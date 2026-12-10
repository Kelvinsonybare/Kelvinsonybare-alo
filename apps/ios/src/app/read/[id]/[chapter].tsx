import { getBook } from "@alo/catalogue";
import { clock, estimateTiming, firstSentenceOf, locate, sentenceStart, tokenize } from "@alo/readalong";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "@/components/brand";
import { usePrefs } from "@/lib/prefs";
import { serif, useColours } from "@/lib/theme";

const SPEEDS = [0.75, 1, 1.25, 1.5];

/**
 * Reading view, presented full screen. "Read along" lights the sentence being
 * told and underlines the word. Until narration is recorded it runs silently at
 * a storytelling pace, labelled as a preview; with audio, the same engine
 * follows the recording.
 */
export default function Reader() {
  const c = useColours();
  const { id, chapter } = useLocalSearchParams<{ id: string; chapter: string }>();
  const book = getBook(id)!;
  const i = book.chapters.findIndex((ch) => ch.id === chapter);
  const ch = book.chapters[i];
  const prev = book.chapters[i - 1];
  const next = book.chapters[i + 1]?.paragraphs ? book.chapters[i + 1] : undefined;
  const isLast = !next && book.kind === "folktale";
  const { prefs, saveProgress } = usePrefs();

  const timing = useMemo(() => estimateTiming(ch.id, ch.paragraphs ?? []), [ch]);
  const [along, setAlong] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [t, setT] = useState(0);
  const pos = locate(timing, t);
  const ended = t >= timing.duration;

  // Where each paragraph sits in the scroll view, for resuming and following along.
  const scroller = useRef<ScrollViewInstance>(null);
  const paraY = useRef<number[]>([]);
  const [readPara, setReadPara] = useState(0);

  // Resume: read-along if that's how this book was last read, at the saved paragraph.
  const started = useRef(false);
  const resumeTo = useRef(0);
  useEffect(() => {
    if (started.current || !prefs.loaded) return;
    started.current = true;
    const saved = prefs.progress[id];
    if (saved?.chapterId !== chapter) return;
    if (saved.mode === "readalong") setAlong(true);
    if (saved.paragraph > 0) {
      resumeTo.current = saved.paragraph;
      setReadPara(saved.paragraph);
      setT(sentenceStart(timing, firstSentenceOf(timing, saved.paragraph)));
    }
  }, [prefs.loaded, prefs.progress, id, chapter, timing]);

  const paragraph = along ? Math.max(0, timing.sentences[pos.sentence]?.paragraph ?? 0) : readPara;
  useEffect(() => {
    if (!started.current) return;
    saveProgress({ bookId: id, chapterId: chapter, paragraph, mode: along ? "readalong" : "read" });
  }, [id, chapter, paragraph, along, saveProgress, prefs.loaded]);

  // The clock: advances while playing, at the chosen speed.
  useEffect(() => {
    if (!playing) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      setT((x) => Math.min(timing.duration, x + (now - last) * speed));
      last = now;
    }, 50);
    return () => clearInterval(timer);
  }, [playing, speed, timing.duration]);
  useEffect(() => { if (ended) setPlaying(false); }, [ended]);

  // Follow the story: bring each new paragraph into view as the telling reaches it.
  const reduceMotion = useRef(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then((r) => { reduceMotion.current = r; }); }, []);
  useEffect(() => {
    if (!along || !playing) return;
    const y = paraY.current[paragraph];
    if (y != null) scroller.current?.scrollTo({ y: Math.max(0, y - 120), animated: !reduceMotion.current });
  }, [along, playing, paragraph]);

  // While reading normally, the paragraph nearest the top of the screen is "where you are".
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (along) return;
    const top = e.nativeEvent.contentOffset.y + 160;
    let p = 0;
    paraY.current.forEach((y, k) => { if (y <= top) p = k; });
    if (p !== readPara) setReadPara(p);
  };

  const jump = useCallback((s: number) => setT(sentenceStart(timing, Math.min(s, timing.sentences.length - 1)) + 1), [timing]);
  const finish = () => {
    saveProgress({ bookId: id, chapterId: chapter, paragraph: 0, mode: along ? "readalong" : "read", status: "finished" });
    router.back();
  };

  const [barW, setBarW] = useState(1);
  const frac = Math.min(1, t / timing.duration);
  let sIndex = 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }} edges={["top"]}>
      <View style={[s.bar, { borderColor: c.hairline }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close"><Icon name="chevD" size={26} color={c.clay} /></Pressable>
        <Text style={[s.barTitle, { color: c.ink3 }]} numberOfLines={1}>{book.title}</Text>
        <Pressable onPress={() => { setAlong((a) => !a); setPlaying(false); }} accessibilityRole="switch" accessibilityState={{ checked: along }} accessibilityLabel="Read along"
          style={[s.alongBtn, along && { backgroundColor: c.moonHighlight }]}>
          <Icon name="text" size={16} color={along ? c.ink : c.clay} />
          <Text style={{ color: along ? c.ink : c.clay, fontSize: 14, fontWeight: "600" }}>Read along</Text>
        </Pressable>
      </View>

      <ScrollView ref={scroller} onScroll={onScroll} scrollEventThrottle={100}
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 28, paddingBottom: along ? 200 : 60 }}>
        <Text style={[s.kicker, { color: c.ink3 }]}>{book.kind === "folktale" ? "PART" : "CHAPTER"} {ch?.n}</Text>
        <Text style={[s.chTitle, { color: c.ink }]} accessibilityRole="header">{ch?.title}</Text>
        {ch?.paragraphs?.map((p, k) => (
          <View key={k} onLayout={(e) => {
            paraY.current[k] = e.nativeEvent.layout.y;
            if (k === resumeTo.current && resumeTo.current > 0) { scroller.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 24), animated: false }); resumeTo.current = 0; }
          }}>
            <Text style={[s.p, { color: c.ink }]}>
              {!along ? p : timing.sentences.filter((x) => x.paragraph === k).map((sen) => {
                const si = sIndex++;
                const lit = si === pos.sentence;
                return (
                  <Text key={si} onPress={() => jump(si)} style={lit ? { backgroundColor: c.moonHighlight } : undefined}>
                    {tokenize(sen.text).map((w, wi) => (
                      <Text key={wi}>{wi > 0 ? " " : ""}<Text style={lit && wi === pos.word ? { textDecorationLine: "underline", textDecorationColor: c.clay } : undefined}>{w}</Text></Text>
                    ))}{" "}
                  </Text>
                );
              })}
            </Text>
          </View>
        ))}
        <View style={[s.nav, { borderColor: c.hairline }]}>
          {prev?.paragraphs ? <Pressable onPress={() => router.replace(`/read/${id}/${prev.id}`)} accessibilityRole="link" style={{ flexShrink: 1 }}><Text style={[s.navLink, { color: c.clay }]}>← {prev.title}</Text></Pressable> : <View />}
          {next ? <Pressable onPress={() => router.replace(`/read/${id}/${next.id}`)} accessibilityRole="link" style={{ flexShrink: 1 }}><Text style={[s.navLink, { color: c.clay, textAlign: "right" }]}>{next.title} →</Text></Pressable>
            : isLast ? <Pressable onPress={finish} accessibilityRole="button" style={{ flexShrink: 1 }}><Text style={[s.navLink, { color: c.clay, textAlign: "right" }]}>The end · mark as finished</Text></Pressable>
            : <Pressable onPress={() => router.back()} accessibilityRole="link"><Text style={[s.navLink, { color: c.clay }]}>End of sample</Text></Pressable>}
        </View>
      </ScrollView>

      {along && (
        <SafeAreaView edges={["bottom"]} style={[s.player, { backgroundColor: c.card, borderColor: c.hairline }]}>
          <Pressable onLayout={(e) => setBarW(e.nativeEvent.layout.width)} onPress={(e) => setT((e.nativeEvent.locationX / barW) * timing.duration)}
            accessibilityRole="adjustable" accessibilityLabel="Position in this part" accessibilityValue={{ text: `${clock(t)} of ${clock(timing.duration)}` }}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(e) => jump(e.nativeEvent.actionName === "increment" ? pos.sentence + 1 : Math.max(0, pos.sentence - 1))}
            style={{ paddingVertical: 10 }}>
            <View style={[s.track, { backgroundColor: c.fill }]}>
              <View style={[s.fill, { width: `${frac * 100}%`, backgroundColor: c.clay }]} />
            </View>
          </Pressable>
          <View style={s.times}>
            <Text style={[s.time, { color: c.ink3 }]}>{clock(t)}</Text>
            <Text style={[s.time, { color: c.ink3 }]}>Preview · no sound yet</Text>
            <Text style={[s.time, { color: c.ink3 }]}>−{clock(timing.duration - t)}</Text>
          </View>
          <View style={s.controls}>
            <Pressable onPress={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])} accessibilityRole="button" accessibilityLabel={`Speed ${speed} times, change`} style={{ width: 56 }}>
              <Text style={{ color: c.ink, fontSize: 15, fontWeight: "600" }}>{speed}×</Text>
            </Pressable>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 28 }}>
              <Pressable onPress={() => jump(Math.max(0, pos.sentence - 1))} hitSlop={10} accessibilityRole="button" accessibilityLabel="Previous sentence"><Icon name="chevL" size={26} color={c.ink} /></Pressable>
              <Pressable onPress={() => { if (ended) setT(0); setPlaying((p) => !p); }} accessibilityRole="button" accessibilityLabel={playing ? "Pause" : ended ? "Start again" : "Play"}
                style={[s.play, { backgroundColor: c.ink }]}>
                <Icon name={playing ? "pause" : "play"} size={22} color={c.paper} />
              </Pressable>
              <Pressable onPress={() => jump(pos.sentence + 1)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Next sentence"><Icon name="chevR" size={26} color={c.ink} /></Pressable>
            </View>
            <View style={{ width: 56 }} />
          </View>
        </SafeAreaView>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, height: 52, borderBottomWidth: StyleSheet.hairlineWidth },
  barTitle: { fontSize: 14, fontWeight: "500", flex: 1, textAlign: "center", marginHorizontal: 10 },
  alongBtn: { flexDirection: "row", alignItems: "center", gap: 6, height: 34, paddingHorizontal: 12, borderRadius: 17 },
  kicker: { fontSize: 12, fontWeight: "600", letterSpacing: 1 },
  chTitle: { fontFamily: serif.semibold, fontSize: 28, marginTop: 4, marginBottom: 18 },
  p: { fontFamily: serif.regular, fontSize: 20, lineHeight: 32, marginBottom: 18 },
  nav: { flexDirection: "row", justifyContent: "space-between", gap: 16, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 18, marginTop: 24 },
  navLink: { fontSize: 16, fontWeight: "500", flexShrink: 1 },
  player: { position: "absolute", left: 0, right: 0, bottom: 0, borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 18, paddingBottom: 8 },
  track: { height: 4, borderRadius: 2, overflow: "hidden" },
  fill: { height: 4 },
  times: { flexDirection: "row", justifyContent: "space-between" },
  time: { fontSize: 12, fontVariant: ["tabular-nums"] },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8, marginBottom: 4 },
  play: { width: 54, height: 54, borderRadius: 27, alignItems: "center", justifyContent: "center" },
});

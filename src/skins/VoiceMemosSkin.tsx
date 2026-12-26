import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Mic, Pause, Play, Search, SkipBack, SkipForward, Star } from "lucide-react";
import type { SkinProps } from "../AppSkins";
import { safeMedia, type Item } from "../schema";
import { useSkinState } from "../skinState";
import "./voice-memos.css";

function timeLabel(value: number) {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const seconds = Math.floor(value);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
function dateLabel(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? Number(match[2]) + "月" + Number(match[3]) + "日" : value;
}
function Waveform({ seed, progress = 0, large = false }: { seed: string; progress?: number; large?: boolean }) {
  const bars = useMemo(
    () => Array.from({ length: large ? 76 : 42 }, (_, index) => {
      const code = seed.charCodeAt(index % Math.max(seed.length, 1)) || 17;
      return 7 + ((code * (index + 5) + index * 13) % (large ? 38 : 22));
    }),
    [seed, large],
  );
  return (
    <div className={"vm-waveform " + (large ? "large" : "")} aria-hidden="true">
      {bars.map((height, index) => (
        <i key={index} className={index / bars.length <= progress ? "played" : ""} style={{ height: height + "px" }} />
      ))}
    </div>
  );
}

export function VoiceMemosSkin(p: SkinProps) {
  const [tab, setTab] = useState("所有录音");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useSkinState<string>(p, "selectedRecording", "");
  const [favorites, setFavorites] = useSkinState<string[]>(p, "favorites", []);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);

  const recordings = [...p.items].filter((item) => item.kind === "audio").sort((a, b) => b.time.localeCompare(a.time));
  const filtered = recordings.filter((item) => {
    const matchesTab = tab === "所有录音" || favorites.includes(item.id) || item.favorite;
    return matchesTab && (item.title + item.body + item.time + item.sender).toLowerCase().includes(query.toLowerCase());
  });
  const selected = recordings.find((item) => item.id === selectedId) ?? null;
  const selectedSrc = selected ? safeMedia(selected.media) : "";

  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [selectedId]);

  const toggleFavorite = (item: Item) => {
    setFavorites((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id]);
  };
  const openRecording = (item: Item) => {
    if (p.creator) {
      p.onItem(item);
      return;
    }
    setSelectedId(item.id);
  };
  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio || !selectedSrc) return;
    if (audio.paused) {
      const result = audio.play();
      void result.then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
  };
  const seek = (value: number) => {
    const audio = audioRef.current;
    if (audio) audio.currentTime = value;
    setCurrentTime(value);
  };
  const changeRate = () => {
    const next = rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1;
    setRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };
  const progress = duration > 0 ? currentTime / duration : 0;

  return (
    <div className="catalog-skin native-voice-memos">
      <header className="app-nav vm-nav">
        <button aria-label={selected ? "返回录音列表" : "返回"} onClick={() => (selected ? setSelectedId("") : p.onBack())}>
          <ChevronLeft size={22} />
          {selected ? "所有录音" : ""}
        </button>
        <strong>语音备忘录</strong>
        <div>
          {p.creator && <button aria-label="添加录音" onClick={p.onAdd}>+</button>}
          {!p.creator && selected && (
            <button aria-label="收藏录音" className="vm-nav-star" onClick={() => toggleFavorite(selected)}>
              <Star size={19} fill={favorites.includes(selected.id) || selected.favorite ? "#ff9f0a" : "none"} />
            </button>
          )}
        </div>
      </header>

      {selected && !p.creator ? (
        <div className="vm-detail-scroll">
          <div className="vm-detail-heading">
            <small>{dateLabel(selected.time)} · {selected.time.slice(-5)}</small>
            <h1>{selected.title}</h1>
            <p>{selected.body || "语音备忘录"}</p>
          </div>
          <div className="vm-player-card">
            <Waveform seed={selected.id} progress={progress} large />
            <div className="vm-time-row">
              <span>{timeLabel(currentTime)}</span>
              <span>{duration ? timeLabel(duration) : selected.meta.duration || "--:--"}</span>
            </div>
            <input className="vm-progress" aria-label="录音播放进度" type="range" min={0} max={duration || 1} step={0.1} value={Math.min(currentTime, duration || 1)} onChange={(event) => seek(Number(event.target.value))} disabled={!selectedSrc || !duration} />
            <div className="vm-player-controls">
              <button aria-label="后退十秒" disabled={!selectedSrc} onClick={() => seek(Math.max(0, currentTime - 10))}>
                <SkipBack size={21} /><small>10</small>
              </button>
              <button className="vm-play-button" aria-label={playing ? "暂停" : "播放"} disabled={!selectedSrc} onClick={togglePlayback}>
                {playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
              </button>
              <button aria-label="前进十秒" disabled={!selectedSrc} onClick={() => seek(Math.min(duration || currentTime + 10, currentTime + 10))}>
                <SkipForward size={21} /><small>10</small>
              </button>
            </div>
            <div className="vm-player-extra">
              <button onClick={changeRate}>{rate}×</button>
              <span>{selectedSrc ? "已保存的录音" : "尚未添加音频文件"}</span>
            </div>
            {selectedSrc && (
              <audio ref={audioRef} src={selectedSrc} preload="metadata"
                onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
                onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                onEnded={() => setPlaying(false)}
              />
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="vm-list-scroll">
            <div className="vm-list-title">
              <div><small>我的录音</small><h1>{tab}</h1></div>
              <span>{filtered.length} 条</span>
            </div>
            <label className="vm-search">
              <Search size={16} />
              <input aria-label="搜索录音" placeholder="搜索录音" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <div className="vm-tabs">
              {["所有录音", "收藏"].map((name) => (
                <button key={name} className={tab === name ? "selected" : ""} onClick={() => setTab(name)}>{name}</button>
              ))}
            </div>
            {filtered.map((item) => (
              <div className="vm-record-row" key={item.id}>
                <button className="vm-record-main" onClick={() => openRecording(item)}>
                  <Waveform seed={item.id} />
                  <span className="vm-record-copy">
                    <strong>{item.title}</strong>
                    <small>{dateLabel(item.time)} · {item.time.slice(-5)}</small>
                  </span>
                  <span className="vm-record-duration">{item.meta.duration || "录音"}</span>
                </button>
                <button className="vm-record-star" aria-label="收藏录音" onClick={() => toggleFavorite(item)}>
                  <Star size={17} fill={favorites.includes(item.id) || item.favorite ? "#ff9f0a" : "none"} />
                </button>
              </div>
            ))}
            {!filtered.length && (
              <div className="vm-empty">
                <span><Mic size={30} /></span>
                <strong>{tab === "收藏" ? "还没有收藏的录音" : "暂无录音"}</strong>
                <p>{p.creator ? "在创作端添加 audio 类型内容，并上传预设录音文件。" : "此处显示手机中保存的剧情录音。"}</p>
              </div>
            )}
          </div>
          <footer className="vm-list-footer">
            <div><span />仅播放预设录音</div>
            <button disabled aria-label="录音功能未启用"><Mic size={22} /></button>
          </footer>
        </>
      )}
    </div>
  );
}

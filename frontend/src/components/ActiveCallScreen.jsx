import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCallStore } from "../store/useCallStore";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Minimize2,
  FlaskConical,
} from "lucide-react";

const formatDuration = (seconds) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

const WAVE_HEIGHTS = [35, 68, 52, 85, 48, 72, 40];

const ActiveCallScreen = () => {
  const {
    activeCall,
    localStream,
    remoteStream,
    isMuted,
    isVideoOff,
    callStatus,
    toggleMute,
    toggleVideo,
    endCall,
    cancelCall,
  } = useCallStore();

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const [minimized, setMinimized] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const isVideo = activeCall?.callType === "video";
  const isCalling = callStatus === "calling";
  const isConnected = callStatus === "connected";
  const isDemo = Boolean(activeCall?.isDemo);

  useLayoutEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, minimized]);

  useLayoutEffect(() => {
    const applyStream = async () => {
      if (!remoteStream) return;

      try {
        if (isVideo) {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream;
            await remoteVideoRef.current.play();
            setAutoplayBlocked(false);
          }
        } else {
          const audioEl = remoteAudioRef.current;
          if (!audioEl) return;

          audioEl.srcObject = remoteStream;
          audioEl.muted = false;
          audioEl.volume = 1;

          const playRemoteAudio = async () => {
            try {
              await audioEl.play();
              setAutoplayBlocked(false);
            } catch (err) {
              if (err.name === "NotAllowedError") {
                setAutoplayBlocked(true);
              }
            }
          };

          const audioTracks = remoteStream.getAudioTracks();
          if (audioTracks.some((track) => !track.muted)) {
            await playRemoteAudio();
          } else {
            audioTracks.forEach((track) => {
              track.onunmute = playRemoteAudio;
            });
          }
        }
      } catch (err) {
        if (err.name === "NotAllowedError") {
          setAutoplayBlocked(true);
        }
      }
    };
    applyStream();
  }, [remoteStream, isVideo]);

  useEffect(() => {
    if (callStatus !== "connected") {
      setElapsed(0);
      return;
    }
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(interval);
  }, [callStatus]);

  if (!activeCall) return null;

  if (minimized) {
    return (
      <div
        className="fixed bottom-6 right-6 z-[9998] flex items-center gap-3 bg-zinc-900/95 border border-white/12 rounded-2xl px-4 py-3 shadow-2xl cursor-pointer backdrop-blur-md"
        onClick={() => setMinimized(false)}
      >
        <img
          src={activeCall?.peerPic || "/avatar.png"}
          alt={activeCall?.peerName}
          className="w-9 h-9 rounded-full object-cover ring-2 ring-emerald-500"
        />
        <div>
          <p className="text-white text-[13px] font-semibold leading-tight">
            {activeCall?.peerName}
          </p>
          <p className="text-emerald-400 text-[11px] tabular-nums mt-0.5">
            {isConnected ? formatDuration(elapsed) : "Calling…"}
            {isDemo ? " · Demo" : ""}
          </p>
        </div>
        <button
          id="end-call-minimized-btn"
          onClick={(e) => {
            e.stopPropagation();
            isConnected ? endCall() : cancelCall();
          }}
          className="ml-2 w-8 h-8 bg-rose-500 hover:bg-rose-400 rounded-full flex items-center justify-center transition cursor-pointer"
        >
          <PhoneOff className="w-4 h-4 text-white" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9998] bg-[#09090b] flex flex-col">
      {/* Remote video / simulated stage */}
      {isVideo ? (
        <>
          {remoteStream && !isDemo ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
              id="remote-video"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d0d12]">
              <div className="relative mb-5">
                {isConnected && (
                  <span className="absolute -inset-3 rounded-full border border-emerald-500/30 animate-ping" />
                )}
                <img
                  src={activeCall?.peerPic || "/avatar.png"}
                  alt={activeCall?.peerName}
                  className="relative w-28 h-28 rounded-full object-cover ring-2 ring-white/15 shadow-2xl"
                />
              </div>
              <h2 className="text-white text-xl font-semibold tracking-tight">
                {activeCall?.peerName}
              </h2>
              <p className="text-zinc-400 text-[13px] mt-1 tabular-nums">
                {isConnected
                  ? `Connected · ${formatDuration(elapsed)}`
                  : "Ringing…"}
              </p>
              {isDemo && (
                <p className="text-zinc-500 text-[11.5px] mt-3 max-w-xs text-center px-4">
                  Simulated video feed — peer stream is simulated locally in Demo Mode.
                </p>
              )}
            </div>
          )}

          {autoplayBlocked && (
            <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/60">
              <button
                onClick={async () => {
                  if (remoteVideoRef.current) {
                    try {
                      await remoteVideoRef.current.play();
                      setAutoplayBlocked(false);
                    } catch {
                      // ignore
                    }
                  }
                }}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full font-semibold text-sm shadow-lg transition cursor-pointer"
              >
                Tap to start video
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0c0c10]">
          <audio
            ref={remoteAudioRef}
            autoPlay
            playsInline
            className="absolute h-px w-px opacity-0 pointer-events-none"
            id="remote-audio"
          />

          <div className="relative mb-6">
            <span className="absolute -inset-3 rounded-full bg-emerald-500/15 animate-ping" />
            <img
              src={activeCall?.peerPic || "/avatar.png"}
              alt={activeCall?.peerName}
              className="relative w-32 h-32 rounded-full object-cover ring-4 ring-emerald-500/35"
            />
          </div>
          <h2 className="text-white text-2xl font-semibold tracking-tight">
            {activeCall?.peerName}
          </h2>
          <p className="text-zinc-400 mt-1.5 text-sm tabular-nums">
            {isConnected ? formatDuration(elapsed) : isCalling ? "Calling…" : "Connecting…"}
          </p>

          {autoplayBlocked && isConnected && (
            <button
              onClick={async () => {
                if (remoteAudioRef.current) {
                  try {
                    await remoteAudioRef.current.play();
                    setAutoplayBlocked(false);
                  } catch {
                    // ignore
                  }
                }
              }}
              className="mt-4 px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full font-semibold text-sm shadow-lg transition cursor-pointer"
            >
              Tap to hear audio
            </button>
          )}

          {isConnected && !autoplayBlocked && (
            <div className="flex items-end gap-1.5 mt-6 h-10">
              {WAVE_HEIGHTS.map((h, i) => (
                <span
                  key={i}
                  className="w-1.5 bg-emerald-400/90 rounded-full animate-pulse"
                  style={{
                    height: `${h}%`,
                    animationDelay: `${i * 0.12}s`,
                    animationDuration: `${0.7 + (i % 3) * 0.15}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Top overlay gradient */}
      {isVideo && (
        <>
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
        </>
      )}

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-white font-semibold text-base leading-tight">
              {activeCall?.peerName}
            </h2>
            <p className="text-zinc-400 text-xs tabular-nums mt-0.5">
              {isConnected ? formatDuration(elapsed) : isCalling ? "Calling…" : "Ringing…"}
            </p>
          </div>
          {isDemo && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-medium">
              <FlaskConical className="w-3 h-3" />
              Demo Call Simulation
            </span>
          )}
        </div>

        <button
          id="minimize-call-btn"
          onClick={() => setMinimized(true)}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
          title="Minimize call"
        >
          <Minimize2 className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* Local PiP preview for video calls */}
      {isVideo && (
        <div className="absolute top-20 right-5 z-20 w-28 h-36 rounded-2xl overflow-hidden border border-white/15 bg-zinc-900 shadow-xl">
          {localStream && !isVideoOff ? (
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              id="local-video"
            />
          ) : (
            <div className="w-full h-full bg-zinc-900 flex flex-col items-center justify-center gap-1.5 px-2 text-center">
              <VideoOff className="w-5 h-5 text-zinc-500" />
              <span className="text-[10px] text-zinc-500">
                {isVideoOff ? "Camera off" : "No camera"}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Bottom control bar */}
      <div className="relative z-10 mt-auto pb-10 flex flex-col items-center gap-6">
        <div className="flex items-center gap-5 bg-zinc-900/80 backdrop-blur-md border border-white/10 px-6 py-4 rounded-3xl shadow-2xl">
          {/* Mute */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              id="toggle-mute-btn"
              onClick={toggleMute}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer ${
                isMuted ? "bg-rose-500/85 hover:bg-rose-500" : "bg-white/12 hover:bg-white/20"
              }`}
            >
              {isMuted ? (
                <MicOff className="w-5 h-5 text-white" />
              ) : (
                <Mic className="w-5 h-5 text-white" />
              )}
            </button>
            <span className="text-zinc-400 text-[11px]">{isMuted ? "Unmute" : "Mute"}</span>
          </div>

          {/* End / Cancel */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              id="end-call-btn"
              onClick={isConnected ? endCall : cancelCall}
              className="w-14 h-14 rounded-full bg-rose-500 hover:bg-rose-400 flex items-center justify-center transition-all duration-150 shadow-lg shadow-rose-500/35 active:scale-95 cursor-pointer"
            >
              <PhoneOff className="w-6 h-6 text-white" />
            </button>
            <span className="text-zinc-400 text-[11px]">End</span>
          </div>

          {/* Video toggle */}
          {isVideo && (
            <div className="flex flex-col items-center gap-1.5">
              <button
                id="toggle-video-btn"
                onClick={toggleVideo}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer ${
                  isVideoOff ? "bg-rose-500/85 hover:bg-rose-500" : "bg-white/12 hover:bg-white/20"
                }`}
              >
                {isVideoOff ? (
                  <VideoOff className="w-5 h-5 text-white" />
                ) : (
                  <Video className="w-5 h-5 text-white" />
                )}
              </button>
              <span className="text-zinc-400 text-[11px]">
                {isVideoOff ? "Cam On" : "Cam Off"}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActiveCallScreen;

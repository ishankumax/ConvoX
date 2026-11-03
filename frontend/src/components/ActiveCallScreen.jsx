import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCallStore } from "../store/useCallStore";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Phone,
  Volume2,
  Minimize2,
} from "lucide-react";

const formatDuration = (seconds) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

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

  // Attach local stream to video element (useLayoutEffect = runs after DOM paint)
  useLayoutEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  // Attach remote stream to audio/video element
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
                console.warn("Autoplay blocked by browser:", err);
                setAutoplayBlocked(true);
              } else {
                console.error("Error playing remote audio:", err);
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
          console.warn("Autoplay blocked by browser:", err);
          setAutoplayBlocked(true);
        } else {
          console.error("Error playing remote stream:", err);
        }
      }
    };
    applyStream();
  }, [remoteStream, isVideo]);

  // Call timer
  useEffect(() => {
    if (callStatus !== "connected") return;
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(interval);
  }, [callStatus]);

  if (!activeCall) return null;

  // Minimized bubble
  if (minimized) {
    return (
      <div
        className="fixed bottom-6 right-6 z-[9998] flex items-center gap-3 bg-zinc-900/95 border border-white/10 rounded-2xl px-4 py-3 shadow-2xl cursor-pointer backdrop-blur-md"
        onClick={() => setMinimized(false)}
      >
        <img
          src={activeCall?.peerPic || "/avatar.png"}
          alt={activeCall?.peerName}
          className="w-9 h-9 rounded-full object-cover ring-2 ring-green-500"
        />
        <div>
          <p className="text-white text-sm font-medium">{activeCall?.peerName}</p>
          <p className="text-green-400 text-xs">
            {isConnected ? formatDuration(elapsed) : "Calling..."}
          </p>
        </div>
        <button
          id="end-call-minimized-btn"
          onClick={(e) => {
            e.stopPropagation();
            isConnected ? endCall() : cancelCall();
          }}
          className="ml-2 w-8 h-8 bg-red-500 hover:bg-red-400 rounded-full flex items-center justify-center transition"
        >
          <PhoneOff className="w-4 h-4 text-white" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9998] bg-zinc-950 flex flex-col">
      {/* Remote video / audio background */}
      {isVideo ? (
        <>
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
            id="remote-video"
          />
          {/* Autoplay-blocked fallback overlay */}
          {autoplayBlocked && (
            <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/60">
              <button
                onClick={async () => {
                  if (remoteVideoRef.current) {
                    try {
                      await remoteVideoRef.current.play();
                      setAutoplayBlocked(false);
                    } catch (e) {
                      console.error("Still blocked:", e);
                    }
                  }
                }}
                className="px-6 py-3 bg-green-500 hover:bg-green-400 text-white rounded-full font-semibold text-sm shadow-lg transition"
              >
                Tap to start video
              </button>
            </div>
          )}
        </>
      ) : (

        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-zinc-900 to-zinc-800">
          {/* Audio call — play remote audio */}
          <audio
            ref={remoteAudioRef}
            autoPlay
            playsInline
            className="absolute h-px w-px opacity-0 pointer-events-none"
            id="remote-audio"
          />

          {/* Audio call — show avatar + animated waveform */}
          <div className="relative mb-6">
            <span className="absolute inset-0 rounded-full bg-green-500/20 animate-ping scale-125" />
            <img
              src={activeCall?.peerPic || "/avatar.png"}
              alt={activeCall?.peerName}
              className="relative w-32 h-32 rounded-full object-cover ring-4 ring-green-500/40"
            />
          </div>
          <h2 className="text-white text-2xl font-bold">{activeCall?.peerName}</h2>
          <p className="text-white/50 mt-2 text-sm">
            {isConnected ? formatDuration(elapsed) : isCalling ? "Calling..." : "Connecting..."}
          </p>

          {/* Autoplay-blocked fallback for audio calls */}
          {autoplayBlocked && isConnected && (
            <button
              onClick={async () => {
                if (remoteAudioRef.current) {
                  try {
                    await remoteAudioRef.current.play();
                    setAutoplayBlocked(false);
                  } catch (e) {
                    console.error("Still blocked:", e);
                  }
                }
              }}
              className="mt-4 px-5 py-2 bg-green-500 hover:bg-green-400 text-white rounded-full font-semibold text-sm shadow-lg transition"
            >
              Tap to hear audio
            </button>
          )}

          {/* Audio wave bars */}
          {isConnected && !autoplayBlocked && (
            <div className="flex items-end gap-1.5 mt-6 h-10">
              {[...Array(7)].map((_, i) => (
                <span
                  key={i}
                  className="w-1.5 bg-green-400 rounded-full animate-pulse"
                  style={{
                    height: `${Math.random() * 60 + 20}%`,
                    animationDelay: `${i * 0.1}s`,
                    animationDuration: `${0.6 + Math.random() * 0.4}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}


      {/* Dark overlay gradient at top and bottom for video calls */}
      {isVideo && (
        <>
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
        </>
      )}

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between p-5">
        <div>
          <h2 className="text-white font-semibold text-lg">{activeCall?.peerName}</h2>
          <p className="text-white/60 text-sm">
            {isConnected ? formatDuration(elapsed) : isCalling ? "Calling..." : "Ringing..."}
          </p>
        </div>

        {/* Minimize button */}
        <button
          id="minimize-call-btn"
          onClick={() => setMinimized(true)}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
        >
          <Minimize2 className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* Local video (PiP) — only for video calls */}
      {isVideo && (
        <div className="absolute top-20 right-4 z-20 w-28 h-36 rounded-2xl overflow-hidden border-2 border-white/20 shadow-xl">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${isVideoOff ? "hidden" : ""}`}
            id="local-video"
          />
          {isVideoOff && (
            <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
              <VideoOff className="w-6 h-6 text-white/40" />
            </div>
          )}
        </div>
      )}

      {/* Bottom control bar */}
      <div className="relative z-10 mt-auto pb-10 flex flex-col items-center gap-6">
        <div className="flex items-center gap-5">
          {/* Mute */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              id="toggle-mute-btn"
              onClick={toggleMute}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg hover:scale-110 active:scale-95 ${
                isMuted ? "bg-red-500/80 hover:bg-red-400" : "bg-white/15 hover:bg-white/25"
              }`}
            >
              {isMuted ? (
                <MicOff className="w-6 h-6 text-white" />
              ) : (
                <Mic className="w-6 h-6 text-white" />
              )}
            </button>
            <span className="text-white/50 text-xs">{isMuted ? "Unmute" : "Mute"}</span>
          </div>

          {/* End / Cancel */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              id="end-call-btn"
              onClick={isConnected ? endCall : cancelCall}
              className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-400 flex items-center justify-center transition-all duration-200 shadow-lg shadow-red-500/40 hover:scale-110 active:scale-95"
            >
              <PhoneOff className="w-7 h-7 text-white" />
            </button>
            <span className="text-white/50 text-xs">End Call</span>
          </div>

          {/* Video toggle */}
          {isVideo && (
            <div className="flex flex-col items-center gap-1.5">
              <button
                id="toggle-video-btn"
                onClick={toggleVideo}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg hover:scale-110 active:scale-95 ${
                  isVideoOff ? "bg-red-500/80 hover:bg-red-400" : "bg-white/15 hover:bg-white/25"
                }`}
              >
                {isVideoOff ? (
                  <VideoOff className="w-6 h-6 text-white" />
                ) : (
                  <Video className="w-6 h-6 text-white" />
                )}
              </button>
              <span className="text-white/50 text-xs">{isVideoOff ? "Start Video" : "Stop Video"}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActiveCallScreen;

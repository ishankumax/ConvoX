/**
 * WebRTC Configuration
 * 
 * This file defines the WebRTC configuration for audio and video calling,
 * including STUN/TURN server settings and media constraints.
 * 
 * Requirements:
 * - 7.2: STUN server configuration for NAT traversal
 * - 18.2: Media constraints for video resolution and quality
 */

/**
 * ICE Server Configuration
 * 
 * Defines STUN and TURN servers for WebRTC peer connection establishment.
 * STUN servers help peers discover their public IP addresses for NAT traversal.
 * TURN servers act as relay fallback when direct peer-to-peer connection fails.
 */
export const webrtcConfig = {
  iceServers: [
    // Public STUN servers (for development and production)
    {
      urls: [
        'stun:stun.l.google.com:19302',
        'stun:stun1.l.google.com:19302',
        'stun:stun2.l.google.com:19302'
      ]
    },
    // TURN server (for production - requires setup)
    // Uncomment and configure when deploying to production
    // {
    //   urls: 'turn:your-turn-server.com:3478',
    //   username: process.env.TURN_USERNAME,
    //   credential: process.env.TURN_CREDENTIAL
    // }
  ],
  // ICE candidate pool size for faster connection establishment
  iceCandidatePoolSize: 10
};

/**
 * Audio Media Constraints
 * 
 * Defines audio capture settings for optimal call quality.
 * Includes echo cancellation, noise suppression, and automatic gain control.
 */
export const audioConstraints = {
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true
  },
  video: false
};

/**
 * Video Media Constraints
 * 
 * Defines video capture settings with resolution and frame rate limits.
 * Maximum 720p resolution to balance quality and bandwidth (Requirement 18.2).
 */
export const videoConstraints = {
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true
  },
  video: {
    width: { ideal: 1280, max: 1280 },
    height: { ideal: 720, max: 720 },
    frameRate: { ideal: 30, max: 30 }
  }
};

/**
 * Call Timeout Configuration
 * 
 * Defines timeout values for various call states.
 */
export const callTimeouts = {
  // Time to wait for call answer before marking as missed (30 seconds)
  RING_TIMEOUT: 30000,
  // Time to wait for reconnection before terminating call (5 seconds)
  RECONNECT_TIMEOUT: 5000,
  // Maximum call duration (4 hours)
  MAX_CALL_DURATION: 14400000,
  // Warning time before max duration (3 hours 50 minutes)
  DURATION_WARNING_TIME: 13800000
};

/**
 * Connection Quality Thresholds
 * 
 * Defines thresholds for connection quality monitoring.
 */
export const connectionQualityThresholds = {
  excellent: { minBitrate: 1000000, maxPacketLoss: 0.01, maxRtt: 100 },
  good: { minBitrate: 500000, maxPacketLoss: 0.05, maxRtt: 200 },
  poor: { minBitrate: 200000, maxPacketLoss: 0.1, maxRtt: 400 }
};

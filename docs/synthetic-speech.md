# Speech model

The speech classifier accepts four seconds of mono 16 kHz audio. Short eligible segments are repeated to length and standardized. WebRTC VAD measures speech activity in 20 ms frames. Segments under one second, with under 0.6 seconds of detected speech, very low RMS or heavy clipping, are inconclusive. Read speech_seconds and the actual window length before interpreting the score.

The network compares human and synthetic speech classes. A negative finding cannot exclude cloning. Music, speech overlap, languages, codecs, microphones and room noise can shift scores. We observed below-threshold results on synthesized speech during integration. No voice identity comparison or vendor attribution is performed.

# Specification

## Summary
**Goal:** Build a multi-room voice chat application where users can create and join voice chat rooms, communicate using WebRTC peer-to-peer audio, and control their audio settings.

**Planned changes:**
- Create backend data model for chat rooms with room details and participant tracking
- Implement backend methods for creating rooms, listing rooms, and managing room membership (join/leave)
- Build frontend home page displaying available rooms with participant counts
- Add room creation form with name and description fields
- Create room view showing room details, participant list, and join/leave controls
- Integrate WebRTC for peer-to-peer voice communication between room participants
- Implement voice controls: mute/unmute toggle, volume adjustment, and push-to-talk option
- Add visual indicators showing which participants are currently speaking
- Integrate Internet Identity for user authentication
- Apply modern dark theme with warm accent colors (oranges, ambers), clean typography, and rounded UI elements

**User-visible outcome:** Users can authenticate with Internet Identity, browse available voice chat rooms, create new rooms, join rooms to talk with other participants using voice, control their microphone and volume settings, see who is speaking in real-time, and leave rooms when done.

import { useState } from 'react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Card, CardContent } from './ui/card';
import { Mic, MicOff, Volume2 } from 'lucide-react';

interface VoiceControlsProps {
  isMuted: boolean;
  onToggleMute: () => void;
  localStream: MediaStream | null;
}

export function VoiceControls({ isMuted, onToggleMute, localStream }: VoiceControlsProps) {
  const [volume, setVolume] = useState([80]);
  const [pushToTalk, setPushToTalk] = useState(false);

  const handleVolumeChange = (value: number[]) => {
    setVolume(value);
    // Apply volume to all audio elements
    const audioElements = document.querySelectorAll('audio');
    audioElements.forEach((audio) => {
      audio.volume = value[0] / 100;
    });
  };

  return (
    <Card className="border-border/50 bg-accent/30">
      <CardContent className="pt-6">
        <div className="space-y-6">
          <div className="flex items-center justify-center gap-4">
            <Button
              onClick={onToggleMute}
              size="lg"
              variant={isMuted ? 'destructive' : 'default'}
              className={
                isMuted
                  ? 'w-16 h-16 rounded-full'
                  : 'w-16 h-16 rounded-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-lg'
              }
            >
              {isMuted ? (
                <MicOff className="w-6 h-6" />
              ) : (
                <Mic className="w-6 h-6" />
              )}
            </Button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Volume2 className="w-4 h-4" />
                Volume
              </Label>
              <span className="text-sm text-muted-foreground">{volume[0]}%</span>
            </div>
            <Slider
              value={volume}
              onValueChange={handleVolumeChange}
              max={100}
              step={1}
              className="w-full"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-background/50">
            <Label htmlFor="push-to-talk" className="text-sm cursor-pointer">
              Push-to-talk mode
            </Label>
            <Switch
              id="push-to-talk"
              checked={pushToTalk}
              onCheckedChange={setPushToTalk}
            />
          </div>

          {pushToTalk && (
            <p className="text-xs text-muted-foreground text-center">
              Hold <kbd className="px-2 py-1 rounded bg-accent text-foreground">Space</kbd> to speak
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

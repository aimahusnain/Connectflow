'use client';

import {
  CallControls,
  CallParticipantsList,
  CallingState,
  PaginatedGridLayout,
  SpeakerLayout,
  useCallStateHooks
} from '@stream-io/video-react-sdk';
import { LayoutList, Users } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useToast } from "@/components/ui/use-toast"
import { cn } from '@/lib/utils';
import EndCallButton from './EndCallButton';
import Loader from './Loader';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

type CallLayoutType = 'grid' | 'speaker-left' | 'speaker-right' | 'speaker-top' | 'speaker-bottom';

const MeetingRoom = () => {
  const { toast } = useToast()
  const searchParams = useSearchParams();
  const isPersonalRoom = !!searchParams.get('personal');
  const router = useRouter();
  const [layout, setLayout] = useState<CallLayoutType>('grid');
  const [showParticipants, setShowParticipants] = useState(false);
  const { useCallCallingState } = useCallStateHooks();

  const callingState = useCallCallingState();

  if (callingState !== CallingState.JOINED) return <Loader />;

  const handleCopyInvitation = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => {
        console.log('URL copied to clipboard');
      })
      .catch((error) => {
        console.error('Failed to copy URL to clipboard:', error);
      });
      toast({
        title: "Invitation Copied",
      })
  };

  const CallLayout = () => {
    switch (layout) {
      case 'speaker-left':
        return <SpeakerLayout participantsBarPosition="right" />;
      case 'speaker-right':
        return <SpeakerLayout participantsBarPosition="left" />;
      case 'speaker-top':
        return <SpeakerLayout participantsBarPosition="bottom" />;
      case 'speaker-bottom':
        return <SpeakerLayout participantsBarPosition="top" />;
      default:
        return <PaginatedGridLayout />;
    }
  };

  return (
    <section className="h-screen w-full flex flex-col justify-between overflow-hidden py-1 text-white">
      <div className="flex w-[100%] min-h-[80%] items-center justify-center pt-2">
        <div className="flex  size-full max-w-[87%] items-center">
          <CallLayout />
        </div>
        <div
          className={cn('h-[calc(100vh-86px)] hidden ml-2', {
            'show-block': showParticipants,
          })}
        >

          <CallParticipantsList onClose={() => setShowParticipants(false)} />
        </div>
      </div>
      {/* video layout and call controls */}
      <div className="flex flex-wrap w-full items-center justify-center gap-5">
        <CallControls onLeave={() => router.push(`/`)}/>

        <DropdownMenu>
          <div className="flex items-center">
            <DropdownMenuTrigger className="cursor-pointer rounded-2xl bg-[#19232d] px-4 py-2 hover:bg-[#4c535b]  ">
              <LayoutList size={20} className="text-white" />
            </DropdownMenuTrigger>
          </div>
          <DropdownMenuContent className="border-dark-1 bg-dark-1 text-white">
            {['Grid', 'Speaker-Left', 'Speaker-Right', 'Speaker-Top', 'Speaker-Bottom'].map((item, index) => (
              <div key={index}>
                <DropdownMenuItem
                  onClick={() =>
                    setLayout(item.toLowerCase() as CallLayoutType)
                  }
                >
                  {item}
                </DropdownMenuItem>
                <DropdownMenuSeparator className="border-dark-1" />
              </div>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button onClick={handleCopyInvitation}>Copy</Button>

        {/* <CallStatsButton /> */}
        <button onClick={() => setShowParticipants((prev) => !prev)}>
          <div className=" cursor-pointer rounded-2xl bg-[#19232d] px-4 py-2 hover:bg-[#4c535b]">
            <Users size={20} className="text-white" />
          </div>
        </button>
        {!isPersonalRoom && <EndCallButton />}
      </div>
    </section>
  );
};

export default MeetingRoom;
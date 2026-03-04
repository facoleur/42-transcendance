"use client";

import { useState } from "react";

interface AudioState {
  isMicrophoneMuted: boolean;
  isHeadphonesMuted: boolean;
}

function useSetup() {
  const [audioState, setAudioState] = useState<AudioState>({
    isMicrophoneMuted: false,
    isHeadphonesMuted: false,
  });

  const toggleMute = () =>
    setAudioState((prev) => ({
      ...prev,
      isMicrophoneMuted: !prev.isMicrophoneMuted,
    }));

  const toggleDeafen = () =>
    setAudioState((prev) => ({
      ...prev,
      isHeadphonesMuted: !prev.isHeadphonesMuted,
    }));

  return { data: audioState, toggleMute, toggleDeafen };
}

// function useSetup() {
//   const queryClient = useQueryClient();
//   const queryKey = queryKeys.setup.all();

//   const query = useQuery({
//     queryKey,
//     queryFn: () => setupQueries.get(),
//   });

//   const mutation = useMutation({
//     mutationFn: (setup: UserControlPanelSetup) => setupQueries.update(setup),
//     onMutate: async (newSetup) => {
//       await queryClient.cancelQueries({ queryKey });
//       const previous =
//         queryClient.getQueryData<UserControlPanelSetup>(queryKey);
//       queryClient.setQueryData(queryKey, newSetup);
//       return { previous };
//     },
//     onError: (_, __, context) => {
//       if (context?.previous) {
//         queryClient.setQueryData(queryKey, context.previous);
//       }
//     },
//     onSettled: () => {
//       queryClient.invalidateQueries({ queryKey });
//     },
//   });

//   const toggleMute = () => {
//     if (!query.data) return;
//     mutation.mutate({
//       ...query.data,
//       isMicrophoneMuted: !query.data.isMicrophoneMuted,
//     });
//   };

//   const toggleDeafen = () => {
//     if (!query.data) return;
//     mutation.mutate({
//       ...query.data,
//       isHeadphonesMuted: !query.data.isHeadphonesMuted,
//     });
//   };

//   return { ...query, toggleMute, toggleDeafen };
// }

export default useSetup;

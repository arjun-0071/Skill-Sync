interface Props {
  meetingId: string;
  meetingName: string;
  userId: string;
  userName: string;
  userImage: string;
}

export const ChatUI = (props: Props) => {
  return (
    <div className="flex items-center justify-center h-96 bg-gray-50 border rounded-lg">
      <p className="text-gray-500">Chat has been migrated to LiveKit and will be available during active calls.</p>
    </div>
  );
};
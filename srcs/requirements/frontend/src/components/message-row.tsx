import { Avatar, AvatarImage } from "@/components/ui/avatar";

export type MessageRowProps = {
  author: string;
  authorAvatarUrl: string;
  createdAt: Date;
  content: string;
  showAuthor: boolean;
};

export const MessageRow = ({
  author,
  authorAvatarUrl,
  createdAt,
  content,
  showAuthor,
}: MessageRowProps) => {
  return (
    <div className="flex flex-row gap-2">
      {showAuthor && (
        <div className="w-8">
          <Avatar>
            <AvatarImage src={authorAvatarUrl} alt="user avatar" />
          </Avatar>
        </div>
      )}

      <div className="flex flex-col">
        {showAuthor && (
          <div className="flex flex-row gap-1">
            <span className="text-xs">{author}</span>
            <div className="text-xs">
              {createdAt.toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        )}

        <div className="flex flex-row gap-2">
          {!showAuthor && (
            <div className="mt-0.5 w-8 text-xs">
              {createdAt.toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          )}

          <div className="text-sm">{content}</div>
        </div>
      </div>
    </div>
  );
};

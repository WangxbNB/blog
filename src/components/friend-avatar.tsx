type Props = {
  avatar: string;
  avatarUrl?: string;
  name: string;
  className?: string;
};

function isImageLike(value: string): boolean {
  return /^https?:\/\//i.test(value) || value.startsWith("/");
}

export function FriendAvatar({ avatar, avatarUrl, name, className = "" }: Props) {
  const imageSource = avatarUrl || (isImageLike(avatar) ? avatar : "");

  if (imageSource) {
    return (
      // Dynamic external avatar URLs are user-provided and may vary by domain.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageSource}
        alt={`${name} avatar`}
        loading="lazy"
        className={`h-10 w-10 rounded-full border border-zinc-200 object-cover ${className}`.trim()}
      />
    );
  }

  return (
    <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white ${className}`.trim()}>
      {avatar}
    </span>
  );
}

import { Avatar } from "./shared";

export type XAccount = {
  displayName: string;
  handle: string;
  avatarTone: "white" | "black" | null;
};

export function xAccountForSender(sender: string, handle = ""): XAccount {
  const candidates = [sender.trim().toLowerCase(), handle.trim().replace(/^@/, "").toLowerCase()];
  if (candidates.some((value) => ["穆祉丞", "czmuhaha", "csno1ll"].includes(value))) {
    return { displayName: "CZMuhaha", handle: "@CSno1LL", avatarTone: "white" };
  }
  if (candidates.some((value) => ["王橹杰", "ljw", "ferisrain"].includes(value))) {
    return { displayName: "LJw", handle: "@FerisRain", avatarTone: "black" };
  }
  const normalizedHandle = handle
    ? handle.startsWith("@") ? handle : "@" + handle
    : sender ? "@" + sender : "@user";
  return {
    displayName: sender || "用户",
    handle: normalizedHandle,
    avatarTone: null,
  };
}

export function XAvatar({
  name,
  handle = "",
  src = "",
}: {
  name: string;
  handle?: string;
  src?: string;
}) {
  const account = xAccountForSender(name, handle);
  if (account.avatarTone) {
    return (
      <span
        className={`catalog-avatar round x-account-avatar ${account.avatarTone}`}
        role="img"
        aria-label={account.displayName}
      />
    );
  }
  return <Avatar name={name} src={src} />;
}

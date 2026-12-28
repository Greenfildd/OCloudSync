import { NAMED_WEBDAV_PROVIDERS, type NamedWebDavProvider, type ProviderKind } from "./types";

export function isNamedWebDavProvider(kind: ProviderKind): kind is NamedWebDavProvider {
  return NAMED_WEBDAV_PROVIDERS.some((provider) => provider === kind);
}

export const NAMED_WEBDAV_SETUP = {
  koofr: {
    name: "Koofr",
    defaultUrl: "https://app.koofr.net/dav/Koofr",
    instructions: "Open Account settings → Preferences → Password and generate an application password. Enter your Koofr email and the generated password.",
    links: [
      { label: "Open Koofr", url: "https://app.koofr.net/" },
      { label: "Koofr WebDAV guide", url: "https://koofr.eu/help/koofr_with_webdav/how-do-i-connect-a-service-to-koofr-through-webdav/" },
    ],
  },
  kdrive: {
    name: "kDrive",
    placeholder: "https://123456.connect.kdrive.infomaniak.com",
    instructions: "Find the numeric kDrive ID in the drive address and replace 123456 in the example URL. Enter your Infomaniak email and create an application password. Your plan must include WebDAV.",
    links: [
      { label: "Open kDrive", url: "https://ksuite.infomaniak.com/" },
      { label: "kDrive WebDAV guide", url: "https://www.infomaniak.com/en/support/faq/2409/kdrive-connect-via-the-webdav-protocol-to-access-files-remotely" },
    ],
  },
  opendrive: {
    name: "OpenDrive",
    defaultUrl: "https://webdav.opendrive.com",
    instructions: "Use the username and password of an OpenDrive account with WebDAV access.",
    links: [{ label: "OpenDrive WebDAV guide", url: "https://www.opendrive.com/webdav" }],
  },
  folderfort: {
    name: "Folder Fort",
    placeholder: "https://connect.<region>.folderfort.com/",
    instructions: "Enable FF Connect for your storage account. Copy the assigned HTTPS WebDAV address, then enter your account email and API token.",
    links: [{ label: "Enable and configure FF Connect", url: "https://www.folderfort.com/ff-connect-beta/" }],
  },
  filen: {
    name: "Filen (local WebDAV)",
    placeholder: "http://127.0.0.1:1900",
    instructions: "Start the WebDAV server in the Filen desktop app or CLI, bound to localhost. Enter its address and the WebDAV credentials you set in Filen. For access from another device, you need an independently configured HTTPS gateway.",
    links: [
      { label: "Filen desktop WebDAV guide", url: "https://docs.filen.io/docs/desktop/webdav/" },
      { label: "Filen CLI WebDAV guide", url: "https://docs.filen.io/docs/cli-rs/managed-rclone/" },
    ],
  },
} satisfies Record<NamedWebDavProvider, {
  name: string;
  defaultUrl?: string;
  placeholder?: string;
  instructions: string;
  links: { label: string; url: string }[];
}>;

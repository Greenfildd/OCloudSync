import { NAMED_S3_PROVIDERS, type NamedS3Provider, type ProviderKind } from "./types";

export function isNamedS3Provider(kind: ProviderKind): kind is NamedS3Provider {
  return NAMED_S3_PROVIDERS.some(provider => provider === kind);
}

export const NAMED_S3_SETUP = {
  oracle: {
    name: "Oracle Object Storage",
    endpoint: "https://<namespace>.compat.objectstorage.<region>.oci.customer-oci.com",
    region: "",
    instructions: "Create an Object Storage bucket and a Customer Secret Key in OCI. Enter the bucket region and its path-style S3 compatibility endpoint.",
    links: [{ label: "Oracle S3 setup", url: "https://docs.oracle.com/en-us/iaas/Content/Object/Tasks/s3compatibleapi.htm" }],
  },
  supabase: {
    name: "Supabase Storage",
    endpoint: "https://<project-ref>.storage.supabase.co/storage/v1/s3",
    region: "",
    instructions: "Enable S3 in Storage settings and copy the endpoint and region. Use a private project dedicated to this vault. Generated S3 keys can access all buckets in the project.",
    links: [{ label: "Supabase S3 settings", url: "https://supabase.com/docs/guides/storage/s3/authentication" }],
  },
  tigris: {
    name: "Tigris",
    endpoint: "https://t3.storage.dev",
    region: "auto",
    instructions: "Create a private bucket and an access key with list, read, write and delete permissions for that bucket.",
    links: [{ label: "Manage Tigris buckets and keys", url: "https://console.tigris.dev/" }],
  },
  "fastly-object-storage": {
    name: "Fastly Object Storage",
    endpoint: "https://<region>.object.fastlystorage.app",
    region: "",
    instructions: "Create a private Object Storage bucket and an access key. Copy the S3 endpoint and matching Fastly region for your bucket.",
    links: [{ label: "Fastly Object Storage setup", url: "https://www.fastly.com/documentation/guides/platform/object-storage/object-storage-quick-start/" }],
  },
} satisfies Record<NamedS3Provider, {
  name: string;
  endpoint: string;
  region: string;
  instructions: string;
  links: { label: string; url: string }[];
}>;

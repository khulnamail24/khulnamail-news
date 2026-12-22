import ImageKit from "imagekit";

let imageKitInstance: ImageKit | null = null;

export function getImageKitConfig() {
  const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

  return { publicKey, privateKey, urlEndpoint };
}

export function getImageKitClient(): ImageKit {
  if (imageKitInstance) {
    return imageKitInstance;
  }

  const { publicKey, privateKey, urlEndpoint } = getImageKitConfig();

  if (!publicKey || !privateKey || !urlEndpoint) {
    throw new Error(
      "Missing ImageKit environment variables (NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT)."
    );
  }

  imageKitInstance = new ImageKit({
    publicKey,
    privateKey,
    urlEndpoint,
  });

  return imageKitInstance;
}

export function getImageKitAuthParams() {
  const client = getImageKitClient();
  const { publicKey, urlEndpoint } = getImageKitConfig();
  const auth = client.getAuthenticationParameters();

  return {
    ...auth,
    publicKey,
    urlEndpoint,
  };
}

export async function uploadImageToImageKit({
  file,
  fileName,
  folder = "/khulnamail/news",
}: {
  file: Buffer | string;
  fileName: string;
  folder?: string;
}) {
  const client = getImageKitClient();

  return client.upload({
    file,
    fileName,
    folder,
    useUniqueFileName: true,
  });
}

export async function deleteImageFromImageKit(fileId: string) {
  const client = getImageKitClient();
  return client.deleteFile(fileId);
}

export function buildImageKitUrl(
  path: string,
  transformations?: Array<Record<string, string | number>>
): string {
  const { urlEndpoint } = getImageKitConfig();
  if (!urlEndpoint) {
    return path;
  }

  const client = getImageKitClient();
  return client.url({
    path,
    transformation: transformations,
  });
}

export interface FolderAssetMeta {
  src: string;
  alt: string;
  width: number;
  height: number;
}

const FOLDER_ASSETS: Record<
  "sharee" | "lungi" | "wholesale" | "retail" | "eezzyfashion",
  FolderAssetMeta
> = {
  sharee: {
    src: "/eezzyfashion/illustrations/folder-sharee.png",
    alt: "Sharee folder",
    width: 396,
    height: 336,
  },
  lungi: {
    src: "/eezzyfashion/illustrations/folder-lungi.png",
    alt: "Lungi folder",
    width: 396,
    height: 336,
  },
  wholesale: {
    src: "/eezzyfashion/illustrations/folder-wholesale.png",
    alt: "Wholesale folder",
    width: 396,
    height: 336,
  },
  retail: {
    src: "/eezzyfashion/illustrations/folder-retail.png",
    alt: "Retail folder",
    width: 396,
    height: 336,
  },
  eezzyfashion: {
    src: "/eezzyfashion/illustrations/folder-eezzyfashion.png",
    alt: "EezzyFashion folder",
    width: 396,
    height: 336,
  },
};

const FALLBACK_ORDER: FolderAssetMeta[] = [
  FOLDER_ASSETS.sharee,
  FOLDER_ASSETS.lungi,
  FOLDER_ASSETS.wholesale,
  FOLDER_ASSETS.retail,
  FOLDER_ASSETS.eezzyfashion,
];

/**
 * Returns a stable 3D folder illustration based on the sheet's slug/name/id.
 * No sheet records are hardcoded — new sheets receive a deterministic fallback folder.
 */
export function getSheetFolderAsset(sheet: {
  id: string;
  name: string;
  slug: string;
}): FolderAssetMeta {
  const key = `${sheet.slug} ${sheet.name}`.toLowerCase();
  if (key.includes("sharee") || key.includes("saree")) return FOLDER_ASSETS.sharee;
  if (key.includes("lungi")) return FOLDER_ASSETS.lungi;
  if (key.includes("wholesale")) return FOLDER_ASSETS.wholesale;
  if (key.includes("retail")) return FOLDER_ASSETS.retail;
  if (key.includes("eezzy")) return FOLDER_ASSETS.eezzyfashion;

  let hash = 0;
  for (let i = 0; i < sheet.id.length; i++) {
    hash = (hash * 31 + sheet.id.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_ORDER[hash % FALLBACK_ORDER.length];
}

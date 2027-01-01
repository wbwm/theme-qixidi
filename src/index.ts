import { defineTheme } from "@openrin/theme-sdk";
import { BaseLayout } from "./layouts/BaseLayout.tsx";
import { themeQixidiMeta } from "./meta.ts";
import { Album } from "./pages/Album.tsx";
import { Archive } from "./pages/Archive.tsx";
import { Categories } from "./pages/Categories.tsx";
import { CategoryDetail } from "./pages/CategoryDetail.tsx";
import { Entry } from "./pages/Entry.tsx";
import { EssayAlbum } from "./pages/EssayAlbum.tsx";
import { EssayDetail } from "./pages/EssayDetail.tsx";
import { Essays } from "./pages/Essays.tsx";
import { Friends } from "./pages/Friends.tsx";
import { Home } from "./pages/Home.tsx";
import { MomentDetail } from "./pages/MomentDetail.tsx";
import { Moments } from "./pages/Moments.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Search } from "./pages/Search.tsx";
import { TagDetail } from "./pages/TagDetail.tsx";
import { Tags } from "./pages/Tags.tsx";
import { themeQixidiSettingsSchema } from "./settings.ts";

export const themeQixidi = defineTheme({
  ...themeQixidiMeta,
  assets: {
    stylesheets: ["qixidi"],
  },
  Layout: BaseLayout,
  pages: {
    Home,
    Entry,
    Archive,
    Tags,
    TagDetail,
    Categories,
    CategoryDetail,
    Moments,
    MomentDetail,
    Friends,
    Search,
    Album,
    Essays,
    EssayAlbum,
    EssayDetail,
    NotFound,
  },
});

export { themeQixidiMeta, themeQixidiSettingsSchema };
export default themeQixidi;

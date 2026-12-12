"use client";

import dynamic from "next/dynamic";

// client-only: the media set is module state, so it must not be shared with server renders of "/"
const FilmPage = dynamic(() => import("@/components/film/FilmPage").then((m) => m.FilmPage), { ssr: false });

export function ProtoClient() {
  return <FilmPage set="proto" />;
}

"use client";

import { useCallback, useState } from "react";
import CinemaIntro from "./intro/CinemaIntro";

/** The anniversary opening on a first visit. Server-rendered, so the page never flashes before it. */
export default function IntroFirstVisit() {
  const [show, setShow] = useState(true);
  const close = useCallback(() => setShow(false), []); // stable: a new function would restart the film
  return show ? <CinemaIntro auto onClose={close} /> : null;
}

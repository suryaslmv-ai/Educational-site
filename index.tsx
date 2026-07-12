import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Drona Tuition Centre — Class X & XII State Board" },
      {
        name: "description",
        content:
          "Drona Tuition Centre: expert coaching for Tamil Nadu State Board Class X & XII. One Marks question banks and live online tests.",
      },
      { property: "og:title", content: "Drona Tuition Centre" },
      {
        property: "og:description",
        content:
          "Expert coaching for Class X & XII Tamil Nadu State Board — One Marks question banks and online tests.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: SiteFrame,
});

function SiteFrame() {
  useEffect(() => {
    // Ensure the iframe fills the viewport
    document.body.style.margin = "0";
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.margin = "";
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <iframe
      src="/site.html"
      title="Drona Tuition Centre"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        border: 0,
        background: "#0A0A0A",
      }}
    />
  );
}

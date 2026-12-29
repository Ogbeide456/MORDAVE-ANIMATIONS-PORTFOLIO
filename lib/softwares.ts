export interface ProjectSoftware { // Define the shape of a software tool used on a project
  name: string; // Human-readable software name stored in Supabase
  icon: string; // Public URL path to the software's standard SVG icon
  invertDark?: boolean; // Optional flag to invert dark/black logos white in dark mode
} // End ProjectSoftware interface

export const PROJECT_SOFTWARES: ProjectSoftware[] = [ // Master list of supported project softwares
  { name: "Revit", icon: "/tools/revit.svg" }, // Autodesk Revit entry
  { name: "AutoCAD", icon: "/tools/autocad.svg" }, // Autodesk AutoCAD entry
  { name: "Autodesk Maya", icon: "/tools/maya.svg" }, // Autodesk Maya entry
  { name: "Blender", icon: "/tools/blender.svg" }, // Blender entry
  { name: "Twinmotion", icon: "/tools/twinmotion.svg", invertDark: true }, // Twinmotion (black SVG inverted in dark mode)
  { name: "DaVinci Resolve", icon: "/tools/davinci-resolve.svg" }, // DaVinci Resolve entry
  { name: "3ds Max", icon: "/tools/3ds-max.svg" }, // Autodesk 3ds Max entry
  { name: "Unreal Engine", icon: "/tools/unreal-engine.svg", invertDark: true }, // Unreal Engine (dark SVG inverted in dark mode)
]; // End PROJECT_SOFTWARES array

export const SOFTWARE_BY_NAME = new Map(PROJECT_SOFTWARES.map((sw) => [sw.name, sw])); // Fast lookup map keyed by software name

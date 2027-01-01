/** Sample topic library. The real one will be written and checked by people, and shared with the Skill mind map. */

export type Topic = {
  name: string;
  /** 1 is basic, 3 is advanced. */
  level: number;
  /** Who needs it: p profiles, n Northstar Labs, v Vertex Labs, c Cloud Technologies. Also x used in a project, m came up in a mock interview. */
  tags: string;
  /** The topic to learn before this one. */
  after: string;
};

export type Skill = { name: string; short: string; topics: Topic[] };

/* name | level | tags | topic to learn first */
const library: Record<string, [short: string, topics: string[]]> = {
  "React": ["Re", [
    "Components|1|pnvc|",
    "JSX|1|pnvc|",
    "Props|1|pnvc|",
    "State|1|pnvcx|",
    "Events|1|pc|",
    "Lists and keys|1|pnc|",
    "Forms|2|pvcx|Events",
    "Effects|2|pnvx|State",
    "Performance|2|pnx|Effects",
    "Testing|2|pnv|Components",
    "Accessibility|2|nc|Forms",
    "Context|2|nv|Props",
    "Custom hooks|2|nvm|Effects",
    "Reducers|2|v|State",
    "Refs|2|c|State",
    "Error handling|2|nm|Effects",
    "Suspense|3|n|Effects",
    "Server parts|3|v|Suspense",
    "Large apps|3|n|Context",
    "Animations|3|c|Refs",
    "Compiler|3||Performance",
    "Micro apps|3||Large apps",
  ]],
  "JavaScript": ["Js", [
    "Types|1|pnvc|",
    "Functions|1|pnvc|",
    "Arrays|1|pnvc|",
    "Objects|1|pnvc|",
    "Events|1|pnc|",
    "Modules|1|pv|",
    "Closures|2|pnvm|Functions",
    "Promises|2|pnvx|Functions",
    "Errors|2|pv|Promises",
    "Async code|2|nvx|Promises",
    "Event loop|2|nv|Promises",
    "Prototypes|2|v|Objects",
    "Web storage|2|c|Objects",
    "Memory|3|n|Closures",
    "Web workers|3|n|Event loop",
    "Streams|3|v|Async code",
    "Security|3|nv|Errors",
    "Design patterns|3|v|Modules",
    "Generators|3||Async code",
    "Proxies|3||Objects",
  ]],
  "HTML & CSS": ["Ht", [
    "Page structure|1|pnvc|",
    "Box model|1|pnvc|",
    "Flexbox|1|pnvc|",
    "Grid|1|pnc|",
    "Forms|1|pvc|",
    "Colours|1|pc|",
    "Small screens|2|pncx|Flexbox",
    "Accessibility|2|pncm|Forms",
    "Typography|2|pc|Box model",
    "Animation|2|c|Box model",
    "Variables|2|nc|Colours",
    "Layers|2|n|Box model",
    "Container sizes|3|nc|Small screens",
    "Print pages|3||Page structure",
    "Themes|3|nc|Variables",
    "New selectors|3|c|Layers",
  ]],
  "TypeScript": ["Ts", [
    "Basic types|1|pnvc|",
    "Interfaces|1|pnvc|",
    "Unions|1|pnvc|",
    "Functions|1|pnv|",
    "Arrays|1|pnv|",
    "Narrowing|2|pnv|Unions",
    "Generics|2|pnvm|Interfaces",
    "Utility types|2|pnx|Interfaces",
    "React types|2|nc|Generics",
    "API types|2|nvx|Interfaces",
    "Enums|2|v|Basic types",
    "Settings|2|v|Basic types",
    "Mapped types|3|n|Generics",
    "Type guards|3|nv|Narrowing",
    "Conditions|3||Generics",
    "Declarations|3|v|Settings",
  ]],
  "Next.js": ["Nx", [
    "Routing|1|pnvc|",
    "Pages|1|pnvc|",
    "Links|1|pvc|",
    "Images|1|pc|",
    "Layouts|1|pnv|",
    "Data loading|2|pnvx|Pages",
    "Server pages|2|pnvm|Pages",
    "Publishing|2|pv|Layouts",
    "Caching|2|nv|Data loading",
    "Forms|2|v|Data loading",
    "Errors|2|v|Routing",
    "Search pages|2|c|Pages",
    "Sign in|3|v|Forms",
    "Middleware|3|v|Routing",
    "Streaming|3|n|Server pages",
    "Edge|3||Middleware",
  ]],
  "Figma": ["Fi", [
    "Frames|1|pc|",
    "Auto layout|1|pncx|",
    "Components|1|pnc|",
    "Text styles|1|pc|",
    "Colours|1|pc|",
    "Constraints|1|p|",
    "Variants|2|pncx|Components",
    "Prototypes|2|pv|Frames",
    "Handoff|2|pncm|Auto layout",
    "Variables|2|nc|Colours",
    "Libraries|2|nc|Components",
    "Dev mode|2|nv|Handoff",
    "Design tokens|3|nc|Variables",
    "Plugins|3||Libraries",
    "Motion|3|c|Prototypes",
  ]],
};

export const skillLibrary: Record<string, Skill> = Object.fromEntries(
  Object.entries(library).map(([name, [short, rows]]) => [name, {
    name,
    short,
    topics: rows.map(row => {
      const [topic, level, tags, after] = row.split("|");
      return { name: topic, level: Number(level), tags, after };
    }),
  }]),
);

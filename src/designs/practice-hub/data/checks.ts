import { lower } from "./dates";
import { skillLibrary } from "./topic-library";

/**
 * How the user answers: one option, several options, one option after reading code,
 * one line of the code, the missing line of the code, or steps in the right order.
 */
export type Kind = "one" | "many" | "read" | "line" | "gap" | "order";

/** Sample questions. The real ones are written and checked by people, and each one names its source. */
export type Question = {
  kind: Kind;
  /** Topic in the library of the skill. */
  topic: string;
  ask: string;
  /** A line with ____ is the gap. */
  code?: string;
  /** Empty when the user answers by pressing a line of the code. */
  options: string[];
  /** Places of the right options, or of the right line. For steps, all places in the right order. */
  right: number[];
  why: string;
  source: [name: string, link: string];
};
export type Check = { id: string; skill: string; /** Empty for a level check over several topics. */ topic: string; questions: Question[] };

const react = (page: string, name: string): [string, string] => [`React docs: ${name}`, `https://react.dev/learn/${page}`];
const handbook = (page: string, name: string): [string, string] => [`TypeScript handbook: ${name}`, `https://www.typescriptlang.org/docs/handbook/2/${page}.html`];

const noEffect: Question = { kind: "one", topic: "Effects", ask: "Which of these does not need an effect?", options: ["Connecting to a chat server", "Making a full name from two state values", "Starting a timer", "Listening to the window size"], right: [1], why: "You can work out the name while rendering. Effects are for things outside React.", source: react("you-might-not-need-an-effect", "You might not need an effect") };

const reactLevel: Question[] = [
  { kind: "one", topic: "Components", ask: "What is a React component?", options: ["A file with the styles of one page", "A function that returns what to show", "A place to store data on the server", "A part of the browser"], right: [1], why: "A component is a JavaScript function that returns what to show on the page.", source: react("your-first-component", "Your first component") },
  { kind: "read", topic: "Components", ask: "Why does React not show this component?", code: "function profile() {\n  return <h1>Alex</h1>;\n}\n\nexport default function App() {\n  return <profile />;\n}", options: ["Its name must start with a capital letter", "It must be a class", "It has no props", "It is in the same file as App"], right: [0], why: "React reads a small first letter as an HTML tag. Name it Profile and it works.", source: react("your-first-component", "Your first component") },
  { kind: "line", topic: "JSX", ask: "Press the line with the mistake.", code: "function Card() {\n  return (\n    <div class=\"card\">\n      <h2>Hello</h2>\n    </div>\n  );\n}", options: [], right: [2], why: "JSX uses className, because class already has a meaning in JavaScript.", source: react("writing-markup-with-jsx", "Writing markup with JSX") },
  { kind: "one", topic: "JSX", ask: "How do you show the value of name inside JSX?", options: ["<p>\"name\"</p>", "<p>$name</p>", "<p>(name)</p>", "<p>{name}</p>"], right: [3], why: "Curly brackets let you use a JavaScript value inside JSX.", source: react("javascript-in-jsx-with-curly-braces", "JavaScript in JSX") },
  { kind: "read", topic: "Props", ask: "What does this show?", code: "function Greeting({ name = \"friend\" }) {\n  return <p>Hello, {name}</p>;\n}\n\n<Greeting />", options: ["Hello,", "Hello, undefined", "Hello, friend", "An error"], right: [2], why: "No name was passed, so React uses the value after the equals sign.", source: react("passing-props-to-a-component", "Passing props") },
  { kind: "one", topic: "Props", ask: "A child needs to change a value that its parent owns. What should the parent pass?", options: ["A function that the child can call", "A copy of the value to change", "Nothing, a child can change its props", "A new component"], right: [0], why: "Props are read only. The parent passes a function, and the child calls it to ask for the change.", source: react("sharing-state-between-components", "Sharing state") },
  { kind: "many", topic: "State", ask: "What makes React render a component again?", options: ["Its own state changes", "A normal variable inside it changes", "Its parent renders again", "A context that it reads changes"], right: [0, 2, 3], why: "State, a parent render and context all start a new render. React does not watch normal variables.", source: react("render-and-commit", "Render and commit") },
  { kind: "order", topic: "State", ask: "A button adds 1 to a counter. What happens after the press?", options: ["React calls the component again", "The click handler runs", "React updates the page", "setCount asks for a new render"], right: [1, 3, 0, 2], why: "The handler sets the state, the new state starts a render, and React changes the page last.", source: react("render-and-commit", "Render and commit") },
  { kind: "gap", topic: "Effects", ask: "The timer must stop when the component goes away. What is missing?", code: "useEffect(() => {\n  const id = setInterval(tick, 1000);\n  ____\n}, []);", options: ["clearInterval(id);", "return () => clearInterval(id);", "return clearInterval(id);", "id.stop();"], right: [1], why: "React runs the function that an effect returns when the component goes away.", source: ["React docs: useEffect", "https://react.dev/reference/react/useEffect"] },
  noEffect,
];

const effects: Question[] = [
  { kind: "read", topic: "Effects", ask: "When does this effect run?", code: "useEffect(() => {\n  document.title = name;\n}, [name]);", options: ["Only once", "After every render", "Before the page shows", "After the first render, and when name changes"], right: [3], why: "The list at the end tells React which values to watch. Here it is only name.", source: react("synchronizing-with-effects", "Synchronizing with effects") },
  { kind: "line", topic: "Effects", ask: "This should connect again when the room changes. Press the line to fix.", code: "useEffect(() => {\n  const room = connect(roomId);\n  return () => room.leave();\n}, []);", options: [], right: [3], why: "The effect uses roomId, so roomId must be in the list: [roomId].", source: react("lifecycle-of-reactive-effects", "Lifecycle of effects") },
  { kind: "one", topic: "Effects", ask: "What is the function that an effect returns for?", options: ["It cleans up what the effect started", "It gives a value to the page", "It runs the effect again", "It stops React from rendering"], right: [0], why: "React calls it before the effect runs again, and when the component goes away.", source: react("synchronizing-with-effects", "Synchronizing with effects") },
  noEffect,
  { kind: "read", topic: "Effects", ask: "What happens here?", code: "const [count, setCount] = useState(0);\n\nuseEffect(() => {\n  setCount(count + 1);\n});", options: ["count goes up once", "Nothing changes", "It renders again and again", "React skips the effect"], right: [2], why: "There is no list, so the effect runs after every render, and each run asks for a new render.", source: react("synchronizing-with-effects", "Synchronizing with effects") },
];

const hooks: Question[] = [
  { kind: "one", topic: "Custom hooks", ask: "How must the name of a custom hook start?", options: ["With hook", "With use", "With a capital letter", "With get"], right: [1], why: "The name starts with use and then a capital letter, such as useOnlineStatus. React tools look for it.", source: react("reusing-logic-with-custom-hooks", "Custom hooks") },
  { kind: "one", topic: "Custom hooks", ask: "When would you write a custom hook?", options: ["When two components need the same logic", "When a component has many styles", "When you want to share one value with every page", "When a function is long"], right: [0], why: "A custom hook takes logic with state or effects out of a component, so others can use it too.", source: react("reusing-logic-with-custom-hooks", "Custom hooks") },
  { kind: "one", topic: "Custom hooks", ask: "Two components both call useCounter. Do they share one count?", options: ["Yes, always", "Yes, when they have the same parent", "Only in development", "No, each one has its own count"], right: [3], why: "Hooks share the logic, not the state. Each call keeps its own state.", source: react("reusing-logic-with-custom-hooks", "Custom hooks") },
  { kind: "line", topic: "Custom hooks", ask: "Press the line that breaks a rule of hooks.", code: "function useUser(id) {\n  if (id) {\n    const [user, setUser] = useState(null);\n  }\n  return id;\n}", options: [], right: [2], why: "Hooks must run in the same order every time, so you cannot call one inside an if.", source: ["React docs: Rules of hooks", "https://react.dev/reference/rules/rules-of-hooks"] },
  { kind: "one", topic: "Custom hooks", ask: "Which one should be a normal function, not a hook?", options: ["One that follows the window size", "One that loads a user into state", "One that turns a date into text", "One that remembers form values"], right: [2], why: "It uses no state and no effect, so a normal function is simpler and works anywhere.", source: react("reusing-logic-with-custom-hooks", "Custom hooks") },
];

const unions: Question[] = [
  { kind: "read", topic: "Unions", ask: "Which values can status have?", code: "type Status = \"open\" | \"closed\";\n\nlet status: Status;", options: ["Any text", "Only \"open\" or \"closed\"", "Both at the same time", "true or false"], right: [1], why: "A union lists every value that is allowed. Anything else is an error.", source: handbook("everyday-types", "Everyday types") },
  { kind: "line", topic: "Unions", ask: "Press the line that gives an error.", code: "function show(id: string | number) {\n  if (typeof id === \"string\") {\n    return id.toUpperCase();\n  }\n  return id.trim();\n}", options: [], right: [4], why: "Text was handled above, so here id is a number. Numbers have no trim.", source: handbook("narrowing", "Narrowing") },
  { kind: "one", topic: "Unions", ask: "value is string | number. What can you call before you check its type?", options: ["Only what both types have", "Everything a string has", "Everything a number has", "Nothing at all"], right: [0], why: "It must work for both types, such as value.toString().", source: handbook("everyday-types", "Everyday types") },
  { kind: "read", topic: "Unions", ask: "Which check lets you use shape.radius?", code: "type Shape =\n  | { kind: \"circle\"; radius: number }\n  | { kind: \"square\"; size: number };", options: ["typeof shape === \"circle\"", "shape.radius > 0", "shape instanceof Shape", "shape.kind === \"circle\""], right: [3], why: "kind is in both shapes, so checking it tells TypeScript which one you have.", source: handbook("narrowing", "Narrowing") },
  { kind: "read", topic: "Unions", ask: "What is the type of result?", code: "let result = Math.random() > 0.5 ? \"yes\" : 10;", options: ["string", "number", "string | number", "any"], right: [2], why: "It can be text or a number, so TypeScript makes a union of both.", source: handbook("narrowing", "Narrowing") },
];

export const checks: Check[] = [
  { id: "react-level", skill: "React", topic: "", questions: reactLevel },
  { id: "react-effects", skill: "React", topic: "Effects", questions: effects },
  { id: "react-custom-hooks", skill: "React", topic: "Custom hooks", questions: hooks },
  { id: "typescript-unions", skill: "TypeScript", topic: "Unions", questions: unions },
];
export const getCheck = (id: string) => checks.find(check => check.id === id) ?? checks[0];

/** The check behind a step such as "Check your React level" or "Practise effects in React". Undefined when it has no sample questions. */
export function checkForStep(name: string) {
  const level = /^(?:Check|Find) your (.+) level$/.exec(name)?.[1];
  const topic = /^(?:Check|Practise) (.+?)(?: in .+)?$/.exec(name)?.[1];
  return checks.find(check => (check.topic ? topic === lower(check.topic) : level === check.skill || (topic === "components" && check.skill === "React")));
}

/** One answer is a list of places, in the same form as `right`. The steps of an order keep the order they were pressed in. */
export const isRight = ({ kind, right }: Question, answer: number[] = []) => (kind === "many" ? answer.toSorted().join() : answer.join()) === right.join();
/** An order is only answered when every step has a number. */
export const isAnswered = ({ kind, options }: Question, answer: number[] = []) => (kind === "order" ? answer.length === options.length : answer.length > 0);

export type TopicScore = { name: string; place: number; right: number; of: number; strong: boolean };

/** Two right answers make a topic Strong in a level check, and 4 of 5 in a check of one topic. */
export function scoreTopics({ skill, questions }: Check, right: boolean[]): TopicScore[] {
  return [...new Set(questions.map(({ topic }) => topic))].map(name => {
    const all = questions.flatMap((question, i) => (question.topic === name ? [right[i]] : []));
    const count = all.filter(Boolean).length;
    return { name, place: skillLibrary[skill].topics.findIndex(topic => topic.name === name), right: count, of: all.length, strong: count / all.length >= 0.8 };
  });
}

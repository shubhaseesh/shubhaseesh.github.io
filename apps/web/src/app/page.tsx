import { sections } from "@/config/sections";

export default function Home() {
  return sections.map(({ id, component: Component }) => (
    <div key={id} id={id}>
      <Component />
    </div>
  ));
}

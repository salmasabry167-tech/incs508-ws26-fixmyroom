import { REQUIREMENTS } from '../requirements.js';

// Requirement "plate": a small enamel-style tag so the requirement stays visible during the demo.
export default function ReqTag({ ids }) {
  const list = Array.isArray(ids) ? ids : [ids];
  return (
    <>
      {list.map((id) => {
        const r = REQUIREMENTS.find((x) => x.id === id);
        return (
          <span key={id} className="plate reqtag" title={r ? `${r.id} (${r.srs}, ${r.type}): ${r.text}` : id}>
            {id}
          </span>
        );
      })}
    </>
  );
}

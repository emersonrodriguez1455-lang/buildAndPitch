"use client";

const LEAF_PATH =
  "M20 4C10 4 4 8.5 4 15c0 2.6 1.7 4.6 4.2 4.9C15.5 20.7 20 14 20 4Z";

function Leaf() {
  return (
    <svg viewBox="0 0 24 24" fill="none" focusable="false">
      <path d={LEAF_PATH} fill="currentColor" opacity=".28" />
      <path
        d={LEAF_PATH}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 20C8 14.5 12 10.5 18 6.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HeroLeaves() {
  return (
    <div className="r2-leaves" aria-hidden="true">
      <span className="r2-leaf-float r2-leaf-float-a">
        <Leaf />
      </span>
      <span className="r2-leaf-float r2-leaf-float-b">
        <Leaf />
      </span>
      <span className="r2-leaf-float r2-leaf-float-c">
        <Leaf />
      </span>
    </div>
  );
}

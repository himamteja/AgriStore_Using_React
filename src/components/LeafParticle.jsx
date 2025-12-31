export default function LeafParticles() {
  const leaves = [
    { left: "10%", delay: "0s" },
    { left: "25%", delay: "1s" },
    { left: "40%", delay: "0.3s" },
    { left: "55%", delay: "2s" },
    { left: "70%", delay: "1s" },
    { left: "85%", delay: "0.5s" },
  ];

  return (
    <>
      {leaves.map((leaf, index) => (
        <div
          key={index}
          className="leaf"
          style={{
            left: leaf.left,
            animationDelay: leaf.delay,
            position: "fixed",
          }}
        ></div>
      ))}
    </>
  );
}

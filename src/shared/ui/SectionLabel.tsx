// Editor-tab style section header: "● projects.tsx"
export function SectionLabel({ file, title }: { file: string; title: string }) {
  return (
    <header className="mb-8">
      <div className="inline-flex items-center gap-2 rounded-t-lg border border-b-0 border-line bg-panel px-4 py-1.5 font-mono text-xs text-mute">
        <span className="h-2 w-2 rounded-full bg-orange" />
        {file}
      </div>
      <h2 className="mt-3 text-4xl font-bold tracking-tight md:text-6xl">{title}</h2>
    </header>
  );
}

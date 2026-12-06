export function HiddenWarning({ onShow }: Readonly<{ onShow: () => void }>) {
  return (
    <div role="alert">
      <span>The audience cannot see this slide: its chapter is hidden.</span>
      <button type="button" onClick={onShow}>
        Show this chapter
      </button>
    </div>
  );
}

import './BasicForm.css';

/** @param {{ children?: import('react').ReactNode }} props */
export default function BasicForm({ children }) {
  /** @param {import('react').FormEvent} e */
  function onSubmit(e) {
    // Keep the story in place instead of navigating the preview iframe.
    e.preventDefault();
  }

  return (
    <form className="basic-form" onSubmit={onSubmit}>
      <label>
        Name
        <input type="text" name="name" />
      </label>
      {children}
    </form>
  );
}

import './Button.css';

/**
 * @param {import('react').ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }} props
 */
export default function Button({ primary, type = 'button', children, ...rest }) {
  return (
    <button type={type} className={primary ? 'primary' : undefined} {...rest}>
      {children}
    </button>
  );
}

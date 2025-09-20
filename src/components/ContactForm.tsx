import { useRef, useState } from "react";
import { useFormDialogContext } from "./FormDialog";

export type ContactFormResult = { email: string; name?: string };

export default function ContactForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const { onClose } = useFormDialogContext();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const validatedEmail = getEmail(email);
      onClose({ email: validatedEmail, name: name || undefined });
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal__body">
        <label htmlFor="name">이름(선택)</label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
        />
        <label htmlFor="email">이메일</label>
        <input
          ref={emailInputRef}
          id="email"
          name="email"
          type="email"
          inputMode="email"
          enterKeyHint="send"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
          aria-invalid={emailError ? "true" : undefined}
          aria-describedby={emailError ? "email-error" : undefined}
          aria-errormessage={emailError ? "email-error" : undefined}
          required
        />
        {emailError && (
          <div
            id="email-error"
            className="form-error"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            {emailError}
          </div>
        )}
      </div>
      <div className="modal__footer">
        <button
          type="button"
          className="button button--ghost"
          onClick={() => onClose(null)}
        >
          취소
        </button>
        <button type="submit" className="button button--primary">
          제출
        </button>
      </div>
    </form>
  );
}

const getEmail = (email: string) => {
  const emailPattern = /.+@.+\..+/;
  if (!email) {
    throw new Error("이메일을 입력해주세요.");
  } else if (!emailPattern.test(email)) {
    throw new Error("올바른 이메일 형식을 입력해주세요.");
  }
  return email;
};

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { FormDialog } from "./components/FormDialog";
import ContactForm, { type ContactFormResult } from "./components/ContactForm";

/**
 * 선언적으로 연락처 폼 모달을 엽니다.
 * 제출 시 입력값을 반환하고, 취소/닫기 시 null을 반환합니다.
 */
export function openFormModal(): Promise<ContactFormResult | null> {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);

  return new Promise<ContactFormResult | null>((resolve) => {
    const handleClose = (value: ContactFormResult | null) => {
      resolve(value);
      setTimeout(() => {
        root.unmount();
        container.remove();
      }, 0);
    };

    const App = () => (
      <StrictMode>
        <FormDialog onClose={handleClose}>
          <div className="modal__header">
            <FormDialog.Title>Contact</FormDialog.Title>
          </div>
          <FormDialog.Description>
            이 대화상자는 모달입니다. ESC로 닫을 수 있습니다.
          </FormDialog.Description>
          <ContactForm />
        </FormDialog>
      </StrictMode>
    );

    root.render(<App />);
  });
}

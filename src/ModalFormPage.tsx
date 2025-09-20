import { useState } from "react";
import { FormDialog } from "./components/FormDialog";
import ContactForm from "./components/ContactForm";
import { openFormModal } from "./openFormModal.js";

// 데모 페이지: 모달 트리거와 포커스 복귀를 관리합니다.

const ModalFormPage = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleDeclarativeModal = async () => {
    const modalResult = await openFormModal();
    setResult(modalResult);
  };

  return (
    <div className="demo-page">
      <div className="demo-container">
        <header className="demo-header">
          <h1>🎯 접근성 모달 폼 테스트</h1>
          <p className="demo-subtitle">
            모든 접근성 요구사항을 충족하는 모달 컴포넌트 데모입니다
          </p>
        </header>

        {/* 모달 트리거 버튼들 */}
        <div className="demo-actions">
          <button
            className="demo-button demo-button--primary"
            onClick={() => setIsOpen(true)}
          >
            <span className="demo-button-icon">📝</span>
            컴포넌트 방식으로 모달 열기
          </button>
          <button
            className="demo-button demo-button--secondary"
            onClick={handleDeclarativeModal}
          >
            <span className="demo-button-icon">🚀</span>
            선언적 방식으로 모달 열기
          </button>
        </div>

        {/* 선언적 호출 결과 표시 */}
        {result && (
          <div className="demo-result">
            <div className="demo-result-header">
              <h3>✅ 선언적 모달 결과</h3>
              <button
                className="demo-result-close"
                onClick={() => setResult(null)}
                aria-label="결과 닫기"
              >
                ×
              </button>
            </div>
            <pre className="demo-result-content">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}

        {/* 기능 설명 카드들 */}
        <div className="demo-features">
          <div className="demo-card">
            <h3>🎯 포커스 관리</h3>
            <p>모달 열기/닫기 시 포커스가 자동으로 관리됩니다</p>
            <ul>
              <li>열릴 때: 모달 제목으로 포커스 이동</li>
              <li>닫힐 때: 트리거 버튼으로 포커스 복귀</li>
              <li>Tab/Shift+Tab으로 모달 내 순환</li>
            </ul>
          </div>

          <div className="demo-card">
            <h3>⌨️ 키보드 접근성</h3>
            <p>키보드만으로 모든 기능을 사용할 수 있습니다</p>
            <ul>
              <li>ESC: 모달 닫기</li>
              <li>Enter: 폼 제출</li>
              <li>Tab: 다음 요소로 이동</li>
            </ul>
          </div>

          <div className="demo-card">
            <h3>🔒 스크롤 제어</h3>
            <p>모달이 열리면 배경 스크롤이 잠깁니다</p>
            <ul>
              <li>배경 스크롤 방지</li>
              <li>모달 내부 스크롤 허용</li>
              <li>닫힐 때 스크롤 복원</li>
            </ul>
          </div>
        </div>

        {/* 배경 스크롤 테스트를 위한 긴 콘텐츠 */}
        <div className="demo-scroll-test">
          <h2>📜 배경 스크롤 테스트</h2>
          <p className="demo-scroll-description">
            모달이 열렸을 때 이 배경 콘텐츠가 스크롤되지 않아야 합니다. 아래로
            스크롤해서 페이지가 충분히 긴지 확인해보세요.
          </p>
          {Array.from({ length: 20 }, (_, i) => (
            <p key={i} className="demo-scroll-content">
              <strong>배경 콘텐츠 {i + 1}:</strong> Lorem ipsum dolor sit amet,
              consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut
              labore et dolore magna aliqua. Ut enim ad minim veniam, quis
              nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
              consequat.
            </p>
          ))}
        </div>
      </div>

      {/* 컴포넌트 방식 모달 */}
      {isOpen && (
        <FormDialog
          onClose={() => {
            setIsOpen(false);
          }}
        >
          <div className="modal__header">
            <FormDialog.Title>Contact</FormDialog.Title>
          </div>
          <FormDialog.Description>
            이 대화상자는 모달입니다. ESC로 닫거나 바깥 영역을 클릭해서 닫을 수
            있습니다.
          </FormDialog.Description>

          {/* 모달 내부 스크롤 테스트를 위한 긴 콘텐츠 */}
          <div className="modal-scroll-test">
            <h4>📋 모달 내부 스크롤 테스트</h4>
            <p className="modal-scroll-description">
              이 영역이 길어지면 모달 내부에서 스크롤이 가능해야 합니다.
            </p>
            <div className="modal-scroll-content">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="modal-scroll-item">
                  <strong>내부 콘텐츠 {i + 1}:</strong> 모달 안의 긴
                  텍스트입니다. 이 내용이 많아지면 모달 내부에서 스크롤이
                  동작해야 합니다. 배경은 스크롤되지 않고 모달 내부만
                  스크롤되어야 합니다.
                </div>
              ))}
            </div>
          </div>

          <ContactForm />
        </FormDialog>
      )}

      {/* 추가 배경 콘텐츠 */}
      <div className="demo-footer">
        <h2>🔚 추가 배경 콘텐츠</h2>
        <p className="demo-footer-description">
          모달이 열렸을 때 이 부분도 스크롤되지 않아야 합니다.
        </p>
        {Array.from({ length: 15 }, (_, i) => (
          <p key={i} className="demo-footer-content">
            <strong>하단 콘텐츠 {i + 1}:</strong> 페이지가 충분히 길어야 스크롤
            잠금 효과를 확인할 수 있습니다. 모달이 열린 상태에서 배경이
            스크롤되지 않는지 테스트해보세요.
          </p>
        ))}
      </div>
    </div>
  );
};

export default ModalFormPage;

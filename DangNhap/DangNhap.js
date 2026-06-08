const button = document.getElementById("DangNhap");

const username = document.getElementById("emailInput");
const password = document.getElementById("passwordInput");

// Hàm kiểm tra và reset vị trí
function checkAndReset() {
  if (username.value !== "" && password.value !== "") {
    button.style.transform = "translate(0,0)";
  }
}

// Khi nhập -> tự động kiểm tra
username.addEventListener("input", checkAndReset);
password.addEventListener("input", checkAndReset);

// Hover né nếu chưa nhập đủ
button.addEventListener("mouseover", () => {
  if (username.value === "" || password.value === "") {
    const x = Math.random() * 200 - 100;
    const y = Math.random() * 100 - 50;

    button.style.transform = `translate(${x}px, ${y}px)`;
  }
});

// Click login
function login() {
  const error = document.getElementById("error");

  if (username.value === "" || password.value === "") {
    error.innerText = "Điền đầy đủ đi 😆";
    error.style.color = "red";
  } else {
    error.innerText = "Login success!";
    error.style.color = "green";
  }
}

// --- CHARACTER ANIMATION LOGIC ---
document.addEventListener('DOMContentLoaded', () => {
  const charPurple = document.getElementById('char-purple');
  const charOrange = document.getElementById('char-orange');
  const charYellow = document.getElementById('char-yellow');
  const charBlack = document.getElementById('char-black');
  
  if (!charPurple || !charOrange || !charYellow || !charBlack) return;

  const characters = [charPurple, charOrange, charYellow, charBlack];
  const emailInput = document.getElementById('emailInput');
  const passwordInput = document.getElementById('passwordInput');
  
  let showPassword = false;
  let lastMouseX = window.innerWidth / 2;
  let lastMouseY = window.innerHeight / 2;

  const hiddenSpan = document.createElement('span');
  hiddenSpan.style.position = 'absolute';
  hiddenSpan.style.visibility = 'hidden';
  hiddenSpan.style.whiteSpace = 'pre';
  document.body.appendChild(hiddenSpan);

  const updateEyes = (targetX, targetY) => {
    const isPasswordFocused = document.activeElement === passwordInput;
    
    characters.forEach(char => {
      if (isPasswordFocused && !showPassword) {
        if (char === charPurple || char.classList.contains('eyes-closed')) return;
      }

      const rect = char.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const angle = Math.atan2(targetY - centerY, targetX - centerX);
      
      // Di chuyển khuôn mặt một chút tạo hiệu ứng thị sai (parallax)
      const face = char.querySelector('.face');
      if (face) {
        const faceDist = Math.min(1, Math.hypot(targetX - centerX, targetY - centerY) / 300);
        const faceX = Math.cos(angle) * faceDist * 6;
        const faceY = Math.sin(angle) * faceDist * 6;
        face.style.setProperty('--face-x', `${faceX}px`);
        face.style.setProperty('--face-y', `${faceY}px`);
      }

      // Di chuyển con ngươi
      const charPupils = char.querySelectorAll('.pupil');
      charPupils.forEach(pupil => {
        const pDist = Math.min(3.5, Math.hypot(targetX - centerX, targetY - centerY) / 60);
        const px = Math.cos(angle) * pDist;
        const py = Math.sin(angle) * pDist;
        pupil.style.transform = `translate(${px}px, ${py}px)`;
      });
    });
  };

  // Theo dõi vị trí chuột
  window.addEventListener('mousemove', (e) => {
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    if (document.activeElement !== emailInput && document.activeElement !== passwordInput) {
      updateEyes(lastMouseX, lastMouseY);
    }
  });

  const trackInput = (input) => {
    const style = window.getComputedStyle(input);
    hiddenSpan.style.font = style.font;
    hiddenSpan.style.letterSpacing = style.letterSpacing;
    hiddenSpan.textContent = input.value.replace(/\s/g, '\u00a0'); 
    const textWidth = hiddenSpan.getBoundingClientRect().width;
    
    const rect = input.getBoundingClientRect();
    const paddingLeft = parseFloat(style.paddingLeft) || 0;
    
    const maxTextWidth = rect.width - paddingLeft * 2 - 20;
    const progress = Math.min(1, textWidth / maxTextWidth);
    document.documentElement.style.setProperty('--typing-progress', progress);
    
    // Tính toán vị trí X của con trỏ văn bản (caret), giới hạn trong chiều rộng ô input
    const x = rect.left + paddingLeft + Math.min(textWidth, maxTextWidth) + 10;
    const y = rect.top + rect.height / 2;
    
    updateEyes(x, y);
  };

  const updateStates = () => {
    const isEmailFocused = document.activeElement === emailInput;
    const isPasswordFocused = document.activeElement === passwordInput;

    // Đặt lại các trạng thái về mặc định
    document.documentElement.style.setProperty('--typing-progress', '0');
    characters.forEach(char => {
      char.classList.remove('turned-back', 'look-email-purple', 'look-email-orange', 'look-email-yellow', 'look-email-black', 'eyes-closed');
      char.querySelector('.mouth').classList.remove('mouth-round');
    });

    if (isPasswordFocused) {
      if (!showPassword) {
        charPurple.classList.add('turned-back');
        // Các nhân vật khác nhắm mắt lại
        characters.forEach(char => {
          if (char !== charPurple) char.classList.add('eyes-closed');
        });
      } else {
        trackInput(passwordInput);
      }
    } else if (isEmailFocused || (emailInput.value.length > 0)) {
      charPurple.classList.add('look-email-purple');
      charOrange.classList.add('look-email-orange');
      charYellow.classList.add('look-email-yellow');
      charBlack.classList.add('look-email-black');
      
      // Miệng chuyển thành hình chữ O khi gõ
      characters.forEach(char => char.querySelector('.mouth').classList.add('mouth-round'));
      
      if (isEmailFocused) {
        trackInput(emailInput);
      } else {
        updateEyes(lastMouseX, lastMouseY);
      }
    } else {
      updateEyes(lastMouseX, lastMouseY);
    }
  };

  emailInput.addEventListener('focus', updateStates);
  emailInput.addEventListener('input', updateStates);
  emailInput.addEventListener('blur', () => {
    updateStates();
    // Khuôn mặt nhân vật Cam gật đầu sau khi nhập xong email
    if (emailInput.value.length > 0) {
      const face = charOrange.querySelector('.face');
      if (face) {
        face.classList.add('face-nod');
        setTimeout(() => face.classList.remove('face-nod'), 400);
      }
    }
  });
  
  passwordInput.addEventListener('focus', updateStates);
  passwordInput.addEventListener('blur', updateStates);
  passwordInput.addEventListener('input', updateStates);

  // Thêm hiệu ứng lắc đầu khi đăng nhập sai
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      // Lắc đầu khi submit
      characters.forEach(char => {
        const face = char.querySelector('.face');
        if (face) {
          face.classList.add('shake');
          setTimeout(() => face.classList.remove('shake'), 500);
        }
      });
    });
  }
});


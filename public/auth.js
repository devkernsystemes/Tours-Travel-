// Handle registration
document.getElementById('register-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  auth.createUserWithEmailAndPassword(email, password)
    .then((cred) => {
      return db.collection('users').doc(cred.user.uid).set({
        name: name,
        email: email,
        role: 'user'
      });
    })
    .then(() => {
      alert('Registration successful!');
      window.location.href = '../index.html';
    })
    .catch(err => alert(err.message));
});

// Handle sign in
document.getElementById('signin-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  auth.signInWithEmailAndPassword(email, password)
    .then((cred) => {
      // Check if admin
      db.collection('users').doc(cred.user.uid).get()
        .then(doc => {
          if (doc.data().role === 'admin') {
            window.location.href = '../admin/dashboard.html';
          } else {
            window.location.href = '../index.html';
          }
        });
    })
    .catch(err => alert(err.message));
});
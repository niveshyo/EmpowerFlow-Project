const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

// Middleware to parse form data and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve Static Files from 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// --- HELPER FUNCTIONS FOR DATABASE ---
// This safely reads and writes to your JSON files without crashing
function readDB(file) {
    try { return JSON.parse(fs.readFileSync(file)); } 
    catch (e) { return []; }
}
function writeDB(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// --- HTML PAGE ROUTES ---
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/insights', (req, res) => res.sendFile(path.join(__dirname, 'public', 'insights.html')));
app.get('/resources', (req, res) => res.sendFile(path.join(__dirname, 'public', 'resources.html')));
app.get('/community', (req, res) => res.sendFile(path.join(__dirname, 'public', 'community.html')));
app.get('/feedback', (req, res) => res.sendFile(path.join(__dirname, 'public', 'feedback.html')));
app.get('/success', (req, res) => res.sendFile(path.join(__dirname, 'public', 'success.html')));
app.get('/gallery.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'gallery.html')));
app.get('/converter.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'converter.html')));

// ==========================================
// FORM SUBMISSIONS (THE MISSING LOGIC)
// ==========================================

// 1. Home Portal Check-in
app.post('/submit', (req, res) => {
    const journal = req.body.journal.toLowerCase();
    let score = 5;
    let reason = "General";

    // AI Mock Logic
    if (journal.includes('toxic') || journal.includes('manager')) { score = 9; reason = "Interpersonal"; }
    else if (journal.includes('deadline') || journal.includes('workload') || journal.includes('heavy')) { score = 8; reason = "Workload"; }
    else if (journal.includes('sick') || journal.includes('tired') || journal.includes('exhausted')) { score = 7; reason = "Health"; }
    else if (journal.includes('great') || journal.includes('win') || journal.includes('amazing')) { score = 2; }

    // Save to Database
    const data = readDB('database.json');
    data.push({
        id: Date.now().toString(),
        empId: req.body.empId || 'Anonymous',
        journal: req.body.journal,
        score: score,
        reason: reason,
        timestamp: new Date().toISOString()
    });
    writeDB('database.json', data);

    res.redirect(`/success?score=${score}&reason=${reason}`);
});

// 2. Feedback Portal Submission
app.post('/submit-feedback', (req, res) => {
    const feedback = readDB('feedback.json');
    feedback.push({
        id: Date.now().toString(),
        empId: req.body.empId || 'Anonymous',
        category: req.body.category,
        suggestion: req.body.suggestion,
        timestamp: new Date().toISOString()
    });
    writeDB('feedback.json', feedback);
    res.redirect('/feedback');
});

// 3. Community Board Post
app.post('/submit-post', (req, res) => {
    const posts = readDB('community.json');
    posts.push({
        id: Date.now().toString(),
        author: req.body.author || 'Anonymous',
        content: req.body.content,
        date: new Date().toLocaleDateString(),
        helpfulScore: 0
    });
    writeDB('community.json', posts);
    res.redirect('/community');
});

// 4. Community Board "Helpful" Like Button
app.post('/like-post', (req, res) => {
    const posts = readDB('community.json');
    const post = posts.find(p => p.id === req.body.postId);
    if (post) {
        post.helpfulScore = (post.helpfulScore || 0) + 1;
        writeDB('community.json', posts);
        res.json({ success: true, newScore: post.helpfulScore });
    } else {
        res.json({ success: false });
    }
});

// 5. Admin Authentication
app.post('/auth', (req, res) => {
    if (req.body.password === 'admin123') {
        res.redirect('/dashboard');
    } else {
        res.redirect('/login.html');
    }
});

// ==========================================
// API ENDPOINTS (For Charts & UI)
// ==========================================
app.get('/api/data', (req, res) => res.json(readDB('database.json')));
app.get('/api/community', (req, res) => res.json(readDB('community.json')));

// Start Server
app.listen(PORT, () => {
    console.log(`WellBeing+ System Online. Ready on port ${PORT}.`);
});
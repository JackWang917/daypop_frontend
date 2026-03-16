import React from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import axios from 'axios';
import Home from './pages/Home';
import Unsubscribe from './pages/Unsubscribe';
import './styles/App.css';

const T = {
    en: {
        footerContact: 'Contact Us',
        footerUnsub: 'Manage Subscriptions',
        footerCopy: '© 2025 DayPop',
        feedbackTitle: 'Contact Us',
        feedbackEmailLabel: 'Email',
        feedbackEmailPlaceholder: 'Enter your email',
        feedbackContentLabel: 'Message',
        feedbackContentPlaceholder: 'Enter your feedback or suggestions',
        feedbackCancel: 'Cancel',
        feedbackSubmit: 'Submit',
        feedbackSubmitting: 'Submitting...',
        feedbackSuccess: 'Thank you for your feedback!',
        feedbackErrorEmail: 'Please enter your email',
        feedbackErrorContent: 'Please enter a message',
        feedbackErrorFail: 'Submission failed, please try again',
    },
    cn: {
        footerContact: '联系我们',
        footerUnsub: '管理订阅',
        footerCopy: '© 2025 DayPop',
        feedbackTitle: '联系我们',
        feedbackEmailLabel: '邮箱',
        feedbackEmailPlaceholder: '请输入您的邮箱',
        feedbackContentLabel: '反馈内容',
        feedbackContentPlaceholder: '请输入您的反馈或建议',
        feedbackCancel: '取消',
        feedbackSubmit: '提交',
        feedbackSubmitting: '提交中...',
        feedbackSuccess: '感谢您的反馈！',
        feedbackErrorEmail: '请输入邮箱',
        feedbackErrorContent: '请输入反馈内容',
        feedbackErrorFail: '提交失败，请稍后重试',
    }
};

class App extends React.Component {
    constructor(props) {
        super(props);
        const browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
        const defaultLang = browserLang.startsWith('en') ? 'en' : 'cn';
        this.state = {
            lang: defaultLang,
            showFeedback: false,
            feedbackEmail: '',
            feedbackContent: '',
            feedbackSubmitting: false,
            feedbackError: null,
            feedbackSuccess: false
        };
    }

    handleLangChange = (lang) => {
        this.setState({ lang });
    }

    handleFeedbackOpen = () => {
        this.setState({
            showFeedback: true,
            feedbackEmail: '',
            feedbackContent: '',
            feedbackError: null,
            feedbackSuccess: false
        });
    }

    handleFeedbackClose = () => {
        this.setState({ showFeedback: false });
    }

    handleFeedbackSubmit = async () => {
        const { feedbackEmail, feedbackContent, lang } = this.state;
        const t = T[lang];
        if (!feedbackEmail.trim()) {
            this.setState({ feedbackError: t.feedbackErrorEmail });
            return;
        }
        if (!feedbackContent.trim()) {
            this.setState({ feedbackError: t.feedbackErrorContent });
            return;
        }
        this.setState({ feedbackSubmitting: true, feedbackError: null });
        try {
            const response = await axios.post('/api/feedback', {
                email: feedbackEmail.trim(),
                feedback: feedbackContent.trim()
            });
            if (response.data.status === 'success') {
                this.setState({ feedbackSuccess: true, feedbackSubmitting: false });
                setTimeout(() => this.setState({ showFeedback: false }), 1500);
            } else {
                this.setState({ feedbackError: response.data.error || t.feedbackErrorFail, feedbackSubmitting: false });
            }
        } catch (error) {
            this.setState({ feedbackError: t.feedbackErrorFail, feedbackSubmitting: false });
        }
    }

    render() {
        const { lang, showFeedback, feedbackEmail, feedbackContent, feedbackSubmitting, feedbackError, feedbackSuccess } = this.state;
        const t = T[lang];

        return (
            <Router>
                <div className="app-container">
                    {/* Language toggle — fixed top-right */}
                    <div className="lang-toggle">
                        <button
                            className={`lang-btn${lang === 'en' ? ' lang-btn-active' : ''}`}
                            onClick={() => this.handleLangChange('en')}
                        >EN</button>
                        <span className="lang-sep">|</span>
                        <button
                            className={`lang-btn${lang === 'cn' ? ' lang-btn-active' : ''}`}
                            onClick={() => this.handleLangChange('cn')}
                        >中文</button>
                    </div>

                    <Switch>
                        <Route path="/home" render={(props) => <Home {...props} lang={lang} />} />
                        <Route path="/unsubscribe" render={(props) => <Unsubscribe {...props} lang={lang} />} />
                        <Route exact path="/" render={(props) => <Home {...props} lang={lang} />} />
                        <Redirect to="/" />
                    </Switch>

                    <footer className="app-footer">
                        <span className="footer-contact" onClick={this.handleFeedbackOpen}>{t.footerContact}</span>
                        <span className="footer-divider">·</span>
                        <a href="/unsubscribe" className="footer-contact">{t.footerUnsub}</a>
                        <span className="footer-divider">·</span>
                        <span className="footer-copy">{t.footerCopy}</span>
                    </footer>

                    {showFeedback && (
                        <div className="feedback-overlay" onClick={this.handleFeedbackClose}>
                            <div className="feedback-dialog" onClick={e => e.stopPropagation()}>
                                <h2>{t.feedbackTitle}</h2>
                                {feedbackSuccess ? (
                                    <div className="feedback-success">{t.feedbackSuccess}</div>
                                ) : (
                                    <>
                                        {feedbackError && <div className="feedback-error">{feedbackError}</div>}
                                        <div className="feedback-field">
                                            <label>{t.feedbackEmailLabel}</label>
                                            <input type="email" value={feedbackEmail}
                                                onChange={e => this.setState({ feedbackEmail: e.target.value })}
                                                placeholder={t.feedbackEmailPlaceholder} disabled={feedbackSubmitting} />
                                        </div>
                                        <div className="feedback-field">
                                            <label>{t.feedbackContentLabel}</label>
                                            <textarea value={feedbackContent}
                                                onChange={e => this.setState({ feedbackContent: e.target.value })}
                                                placeholder={t.feedbackContentPlaceholder} rows="5" maxLength={3000}
                                                disabled={feedbackSubmitting} />
                                            <span className="feedback-char-count">{feedbackContent.length}/3000</span>
                                        </div>
                                        <div className="feedback-actions">
                                            <button className="feedback-btn-cancel" onClick={this.handleFeedbackClose} disabled={feedbackSubmitting}>{t.feedbackCancel}</button>
                                            <button className="feedback-btn-submit" onClick={this.handleFeedbackSubmit} disabled={feedbackSubmitting}>
                                                {feedbackSubmitting ? t.feedbackSubmitting : t.feedbackSubmit}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </Router>
        );
    }
}

export default App;

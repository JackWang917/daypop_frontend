import React from 'react';
import axios from 'axios';
import '../styles/Home.css';

const COOKIE_NAME = 'daypop_email';
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year in seconds

function getEmailFromCookie() {
    const match = document.cookie.match(new RegExp('(?:^|; )' + COOKIE_NAME + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : '';
}

function saveEmailToCookie(email) {
    document.cookie = COOKIE_NAME + '=' + encodeURIComponent(email) + ';max-age=' + COOKIE_MAX_AGE + ';path=/;SameSite=Lax';
}

// Convert a local HH:mm string to UTC HH:mm using the browser's timezone offset
function localTimeToUtc(localHHmm) {
    const [hours, minutes] = localHHmm.split(':').map(Number);
    const d = new Date();
    d.setHours(hours, minutes, 0, 0);
    const utcH = String(d.getUTCHours()).padStart(2, '0');
    const utcM = String(d.getUTCMinutes()).padStart(2, '0');
    return `${utcH}:${utcM}`;
}

const T = {
    en: {
        heroSubtitle: 'Subscribe to any topic and get AI-curated updates delivered to your inbox every day.',
        formTitle: 'Create Subscription',
        topicLabel: 'Topic',
        topicPlaceholder: 'Enter a topic you want to follow, e.g.: AI Technology Applications',
        exampleLabel: 'Examples:',
        exampleTopics: [
            'Personal finance & investing basics',
            'Stomach Health and Targeted Care Tips'
        ],
        deliverTimeLabel: 'Delivery Time (Daily)',
        emailLabel: 'Email Address',
        submitBtn: 'Subscribe',
        submittingBtn: 'Submitting...',
        successTitle: 'Subscribed!',
        newSubscribeBtn: 'Subscribe to Another Topic',
        errorTopic: 'Please enter a topic',
        errorEmail: 'Please enter your email address',
        errorEmailInvalid: 'Please enter a valid email address',
        errorFail: 'Subscription failed, please try again',
    },
    cn: {
        heroSubtitle: 'AI每日知识推送',
        formTitle: '创建订阅',
        topicLabel: '输入您想订阅的问题:',
        topicPlaceholder: '例如：AI 技术应用知识\n或者\n每日健康养生小知识',
        exampleLabel: '示例：',
        exampleTopics: [
            '个人理财与投资入门',
            '养胃与精准调理小知识'
        ],
        deliverTimeLabel: '推送时间（每天）',
        emailLabel: '您的邮箱:',
        submitBtn: '创建订阅',
        submittingBtn: '提交中...',
        successTitle: '订阅成功！',
        newSubscribeBtn: '继续订阅其他主题',
        errorTopic: '请输入您想订阅的主题',
        errorEmail: '请输入您的邮箱地址',
        errorEmailInvalid: '请输入有效的邮箱地址',
        errorFail: '订阅失败，请稍后重试',
    }
};

class Home extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            topic: '',
            deliverHour: '09',
            deliverMinute: '00',
            email: '',
            submitting: false,
            success: false,
            successMessage: '',
            error: null,
            isRecording: false,
        };
        this.recognition = null;
    }

    componentDidMount() {
        this.updateSEO();
        const savedEmail = getEmailFromCookie();
        if (savedEmail) {
            this.setState({ email: savedEmail });
        }
    }

    componentDidUpdate(prevProps) {
        if (prevProps.lang !== this.props.lang) {
            this.updateSEO();
        }
    }

    updateSEO() {
        const lang = this.props.lang || 'en';
        if (lang === 'cn') {
            document.title = 'DayPop - AI智能每日知识推送 | 订阅任何主题';
            document.querySelector('meta[name="description"]')?.setAttribute('content',
                'DayPop - 订阅你感兴趣的任何主题，AI每天定时搜索最新内容并推送到你的邮箱。支持Python编程、个人理财、健康养生、AI科技等热门主题。');
        } else {
            document.title = 'DayPop - AI-Powered Daily Digest | Subscribe to Any Topic';
            document.querySelector('meta[name="description"]')?.setAttribute('content',
                'DayPop delivers AI-curated daily updates on any topic straight to your inbox. Subscribe to Python tips, personal finance, health research, AI breakthroughs & more. Free smart email newsletter.');
        }
    }

    handleSubmit = async (e) => {
        e.preventDefault();
        const { topic, deliverHour, deliverMinute, email } = this.state;
        const deliverTime = `${deliverHour}:${deliverMinute}`;
        const lang = this.props.lang || 'en';
        const t = T[lang];

        if (!topic.trim()) {
            this.setState({ error: t.errorTopic });
            return;
        }
        if (!email.trim()) {
            this.setState({ error: t.errorEmail });
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            this.setState({ error: t.errorEmailInvalid });
            return;
        }

        this.setState({ submitting: true, error: null });

        try {
            const response = await axios.post('/api/subscribe', {
                topic: topic.trim(),
                deliverTime: localTimeToUtc(deliverTime),
                email: email.trim(),
                lang
            });
            if (response.data.status === 'success') {
                saveEmailToCookie(email.trim());
                this.setState({
                    success: true,
                    successMessage: response.data.message,
                    submitting: false,
                    topic: '',
                    email: ''
                });
            } else {
                this.setState({
                    error: response.data.error || t.errorFail,
                    submitting: false
                });
            }
        } catch (error) {
            this.setState({
                error: error.response?.data?.error || t.errorFail,
                submitting: false
            });
        }
    }

    handleVoiceInput = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            const lang = this.props.lang || 'en';
            this.setState({
                error: lang === 'cn' ? '您的浏览器不支持语音输入' : 'Your browser does not support voice input'
            });
            return;
        }

        if (this.state.isRecording && this.recognition) {
            this.recognition.stop();
            return;
        }

        const recognition = new SpeechRecognition();
        this.recognition = recognition;
        const lang = this.props.lang || 'en';
        recognition.lang = lang === 'cn' ? 'zh-CN' : 'en-US';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            this.setState({ isRecording: true, error: null });
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            this.setState(prev => ({
                topic: prev.topic ? prev.topic + ' ' + transcript : transcript,
            }));
        };

        recognition.onerror = (event) => {
            this.setState({ isRecording: false });
            if (event.error !== 'aborted') {
                const errMsg = lang === 'cn' ? '语音识别失败，请重试' : 'Voice recognition failed, please try again';
                this.setState({ error: errMsg });
            }
        };

        recognition.onend = () => {
            this.setState({ isRecording: false });
            this.recognition = null;
        };

        recognition.start();
    }

    handleExampleClick = (topic) => {
        this.setState({ topic, success: false, error: null });
    }

    handleNewSubscription = () => {
        this.setState({ success: false, successMessage: '', error: null });
    }

    render() {
        const { topic, deliverHour, deliverMinute, email, submitting, success, successMessage, error, isRecording } = this.state;
        const lang = this.props.lang || 'en';
        const t = T[lang];

        return (
            <div className="home-container">
                <div className="hero-section">
                    <h1>DayPop</h1>
                    <p className="hero-subtitle">{t.heroSubtitle}</p>
                </div>

                <div className="subscribe-card">
                    {success ? (
                        <div className="success-container">
                            <div className="success-icon">✓</div>
                            <h2 className="success-title">{t.successTitle}</h2>
                            <p className="success-message">{successMessage}</p>
                            <button className="btn-new-subscribe" onClick={this.handleNewSubscription}>
                                {t.newSubscribeBtn}
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={this.handleSubmit}>
                            
                            {error && <div className="form-error">{error}</div>}

                            <div className="form-group">
                                <label className="form-label">{t.topicLabel}</label>
                                <div className="topic-input-wrapper">
                                    <textarea
                                        className="form-textarea"
                                        value={topic}
                                        onChange={e => this.setState({ topic: e.target.value, error: null })}
                                        placeholder={t.topicPlaceholder}
                                        rows="3"
                                        maxLength={100}
                                        disabled={submitting}
                                    />
                                    <button
                                        type="button"
                                        className={`voice-btn${isRecording ? ' voice-btn-recording' : ''}`}
                                        onClick={this.handleVoiceInput}
                                        disabled={submitting}
                                        title={lang === 'cn' ? '语音输入' : 'Voice input'}
                                    >
                                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                                            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5z"/>
                                            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                                        </svg>
                                    </button>
                                </div>
                                <div className="example-topics">
                                    <span className="example-label">{t.exampleLabel}</span>
                                    {t.exampleTopics.map((ex, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            className="example-tag"
                                            onClick={() => this.handleExampleClick(ex)}
                                        >
                                            {ex}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">{t.deliverTimeLabel}</label>
                                <div className="time-picker-row">
                                    <select
                                        className="form-select time-select"
                                        value={deliverHour}
                                        onChange={e => this.setState({ deliverHour: e.target.value })}
                                        disabled={submitting}
                                    >
                                        {Array.from({ length: 24 }, (_, i) => {
                                            const v = String(i).padStart(2, '0');
                                            return <option key={v} value={v}>{v}</option>;
                                        })}
                                    </select>
                                    <span className="time-separator">:</span>
                                    <select
                                        className="form-select time-select"
                                        value={deliverMinute}
                                        onChange={e => this.setState({ deliverMinute: e.target.value })}
                                        disabled={submitting}
                                    >
                                        {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(i => {
                                            const v = String(i).padStart(2, '0');
                                            return <option key={v} value={v}>{v}</option>;
                                        })}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">{t.emailLabel}</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    value={email}
                                    onChange={e => this.setState({ email: e.target.value, error: null })}
                                    placeholder="your@email.com"
                                    disabled={submitting}
                                />
                            </div>

                            <button type="submit" className="btn-subscribe" disabled={submitting}>
                                {submitting ? t.submittingBtn : t.submitBtn}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        );
    }
}

export default Home;

import React from 'react';
import axios from 'axios';
import '../styles/Unsubscribe.css';

function getEmailFromCookie() {
    const match = document.cookie.match(new RegExp('(?:^|; )daypop_email=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : '';
}

// Convert UTC HH:mm to local HH:mm for display
function utcTimeToLocal(utcHHmm) {
    const [hours, minutes] = utcHHmm.split(':').map(Number);
    const d = new Date();
    d.setUTCHours(hours, minutes, 0, 0);
    const localH = String(d.getHours()).padStart(2, '0');
    return `${localH}:00`;
}

// Convert local HH:mm to UTC HH:mm
function localTimeToUtc(localHHmm) {
    const [hours, minutes] = localHHmm.split(':').map(Number);
    const d = new Date();
    d.setHours(hours, minutes, 0, 0);
    const utcH = String(d.getUTCHours()).padStart(2, '0');
    const utcM = String(d.getUTCMinutes()).padStart(2, '0');
    return `${utcH}:${utcM}`;
}

// Generate hourly time slots for the select dropdown
function generateTimeSlots() {
    const en = [];
    const cn = [];
    for (let h = 7; h <= 22; h++) {
        const value = `${String(h).padStart(2, '0')}:00`;
        const period = h < 12 ? 'AM' : 'PM';
        const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
        en.push({ value, label: `${h12}:00 ${period}` });
        let cnPeriod;
        if (h < 12) cnPeriod = '\u4e0a\u5348';
        else if (h === 12) cnPeriod = '\u4e2d\u5348';
        else if (h < 18) cnPeriod = '\u4e0b\u5348';
        else cnPeriod = '\u665a\u4e0a';
        cn.push({ value, label: `${cnPeriod} ${value}` });
    }
    return { en, cn };
}

const DELIVER_TIMES = generateTimeSlots();

const T = {
    en: {
        title: 'Manage Subscriptions',
        emailLabel: 'Email Address',
        emailPlaceholder: 'Enter your subscribed email',
        sendCodeBtn: 'Manage Subscriptions',
        sendingCode: 'Sending...',
        codeTitle: 'Enter Verification Code',
        codeDesc: 'A 4-digit code has been sent to your email.',
        codePlaceholder: '4-digit code',
        verifyBtn: 'Verify & Query',
        verifying: 'Verifying...',
        resendCode: 'Resend Code',
        noSubscriptions: 'No active subscriptions found for this email.',
        submitBtn: 'Submit Changes',
        submitting: 'Submitting...',
        unsubscribeOne: 'Unsubscribe',
        successTitle: 'Changes Saved!',
        successDesc: 'Your subscriptions have been updated.',
        backBtn: 'Back to DayPop',
        errorEmail: 'Please enter your email address',
        errorEmailInvalid: 'Please enter a valid email address',
        errorCode: 'Please enter the 4-digit verification code',
        errorFail: 'Something went wrong. Please try again.',
        cancelBtn: 'Back',
        noChanges: 'No changes to submit.',
        confirmUnsub: 'Unsubscribe from this topic?',
        codeSent: 'Verification code sent! Please check your email.',
    },
    cn: {
        title: '\u7ba1\u7406\u8ba2\u9605',
        emailLabel: '\u90ae\u7bb1\u5730\u5740',
        emailPlaceholder: '\u8bf7\u8f93\u5165\u60a8\u8ba2\u9605\u65f6\u4f7f\u7528\u7684\u90ae\u7bb1',
        sendCodeBtn: '\u7ba1\u7406\u8ba2\u9605',
        sendingCode: '\u53d1\u9001\u4e2d...',
        codeTitle: '\u8f93\u5165\u9a8c\u8bc1\u7801',
        codeDesc: '\u5df2\u5411\u60a8\u7684\u90ae\u7bb1\u53d1\u9001\u4e864\u4f4d\u9a8c\u8bc1\u7801\u3002',
        codePlaceholder: '4\u4f4d\u9a8c\u8bc1\u7801',
        verifyBtn: '\u9a8c\u8bc1\u5e76\u67e5\u8be2',
        verifying: '\u9a8c\u8bc1\u4e2d...',
        resendCode: '\u91cd\u65b0\u53d1\u9001',
        noSubscriptions: '\u672a\u627e\u5230\u8be5\u90ae\u7bb1\u7684\u6709\u6548\u8ba2\u9605\u3002',
        submitBtn: '\u63d0\u4ea4\u4fee\u6539',
        submitting: '\u63d0\u4ea4\u4e2d...',
        unsubscribeOne: '\u53d6\u6d88\u8ba2\u9605',
        successTitle: '\u4fee\u6539\u5df2\u4fdd\u5b58\uff01',
        successDesc: '\u60a8\u7684\u8ba2\u9605\u5df2\u66f4\u65b0\u3002',
        backBtn: '\u8fd4\u56de DayPop',
        errorEmail: '\u8bf7\u8f93\u5165\u90ae\u7bb1\u5730\u5740',
        errorEmailInvalid: '\u8bf7\u8f93\u5165\u6709\u6548\u7684\u90ae\u7bb1\u5730\u5740',
        errorCode: '\u8bf7\u8f93\u51654\u4f4d\u9a8c\u8bc1\u7801',
        errorFail: '\u64cd\u4f5c\u5931\u8d25\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5\u3002',
        cancelBtn: '\u8fd4\u56de',
        noChanges: '\u6ca1\u6709\u9700\u8981\u63d0\u4ea4\u7684\u4fee\u6539\u3002',
        confirmUnsub: '\u786e\u5b9a\u53d6\u6d88\u8ba2\u9605\u8be5\u4e3b\u9898\uff1f',
        codeSent: '\u9a8c\u8bc1\u7801\u5df2\u53d1\u9001\uff0c\u8bf7\u67e5\u770b\u60a8\u7684\u90ae\u7bb1\u3002',
    }
};

class Unsubscribe extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            // Steps: 'email' | 'verify' | 'list'
            step: 'email',
            email: '',
            code: '',
            verifiedCode: '',
            emailToken: '',   // token from email link (bypasses verification)
            // original data from server (for comparison)
            originalSubs: [],
            // editable copy
            editedSubs: [],
            loading: false,
            error: null,
            successMsg: null,
        };
    }

    componentDidMount() {
        this.updateSEO();
        const savedEmail = getEmailFromCookie();
        if (savedEmail) {
            this.setState({ email: savedEmail });
        }

        // Check for token-based access from email link (?token=...)
        const params = new URLSearchParams(this.props.location?.search || window.location.search);
        const token = params.get('token');
        if (token) {
            this.setState({ emailToken: token, loading: true, error: null }, () => {
                this.loadSubscriptionsByToken(token);
            });
        }
    }

    loadSubscriptionsByToken = async (token) => {
        const lang = this.props.lang || 'en';
        const t = T[lang];
        try {
            const response = await axios.get('/api/subscriptions/by-token', { params: { token } });
            if (response.data.status === 'success') {
                const email = response.data.email;
                const subs = (response.data.subscriptions || []).map(s => ({
                    topic: s.topic,
                    deliverTime: s.deliverTime,
                    localTime: utcTimeToLocal(s.deliverTime),
                }));
                this.setState({
                    email,
                    originalSubs: subs.map(s => ({ ...s })),
                    editedSubs: subs.map(s => ({ ...s })),
                    step: 'list',
                    loading: false,
                });
            } else {
                this.setState({ error: response.data.error || t.errorFail, loading: false });
            }
        } catch (e) {
            this.setState({ error: t.errorFail, loading: false });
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
            document.title = 'DayPop - \u7ba1\u7406\u8ba2\u9605 | \u9000\u8ba2\u4e3b\u9898';
            document.querySelector('meta[name="description"]')?.setAttribute('content',
                'DayPop\u8ba2\u9605\u7ba1\u7406 - \u67e5\u770b\u3001\u7ba1\u7406\u6216\u53d6\u6d88\u60a8\u7684\u6bcf\u65e5AI\u63a8\u9001\u8ba2\u9605\u3002');
        } else {
            document.title = 'DayPop - Manage Subscriptions | Unsubscribe Topics';
            document.querySelector('meta[name="description"]')?.setAttribute('content',
                'Manage your DayPop subscriptions. View, manage, or cancel your AI-powered daily email digests.');
        }
    }

    handleSendCode = async () => {
        const { email } = this.state;
        const lang = this.props.lang || 'en';
        const t = T[lang];

        if (!email.trim()) {
            this.setState({ error: t.errorEmail });
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            this.setState({ error: t.errorEmailInvalid });
            return;
        }

        this.setState({ loading: true, error: null });

        try {
            const response = await axios.post('/api/unsubscribe/send-code', { email: email.trim() });
            if (response.data.status === 'success') {
                this.setState({ step: 'verify', loading: false, successMsg: t.codeSent });
            } else {
                this.setState({ error: response.data.error || t.errorFail, loading: false });
            }
        } catch (e) {
            this.setState({ error: t.errorFail, loading: false });
        }
    }

    handleVerifyAndQuery = async () => {
        const { email, code } = this.state;
        const lang = this.props.lang || 'en';
        const t = T[lang];

        if (!code.trim() || code.trim().length !== 4) {
            this.setState({ error: t.errorCode });
            return;
        }

        this.setState({ loading: true, error: null, successMsg: null });

        try {
            const response = await axios.get('/api/subscriptions', {
                params: { email: email.trim(), code: code.trim() }
            });
            if (response.data.status === 'success') {
                const subs = (response.data.subscriptions || []).map(s => ({
                    topic: s.topic,
                    deliverTime: s.deliverTime,
                    localTime: utcTimeToLocal(s.deliverTime),
                }));
                this.setState({
                    originalSubs: subs.map(s => ({ ...s })),
                    editedSubs: subs.map(s => ({ ...s })),
                    verifiedCode: code.trim(),
                    step: 'list',
                    loading: false,
                    successMsg: null,
                });
            } else {
                this.setState({ error: response.data.error || t.errorFail, loading: false });
            }
        } catch (e) {
            this.setState({ error: t.errorFail, loading: false });
        }
    }

    handleResendCode = async () => {
        const { email } = this.state;
        const lang = this.props.lang || 'en';
        const t = T[lang];

        this.setState({ loading: true, error: null, successMsg: null });

        try {
            const response = await axios.post('/api/unsubscribe/send-code', { email: email.trim() });
            if (response.data.status === 'success') {
                this.setState({ loading: false, successMsg: t.codeSent, code: '' });
            } else {
                this.setState({ error: response.data.error || t.errorFail, loading: false });
            }
        } catch (e) {
            this.setState({ error: t.errorFail, loading: false });
        }
    }

    handleTopicChange = (index, newTopic) => {
        this.setState(prev => {
            const edited = [...prev.editedSubs];
            edited[index] = { ...edited[index], topic: newTopic };
            return { editedSubs: edited, error: null, successMsg: null };
        });
    }

    handleTimeChange = (index, newLocalTime) => {
        this.setState(prev => {
            const edited = [...prev.editedSubs];
            edited[index] = { ...edited[index], localTime: newLocalTime };
            return { editedSubs: edited, error: null, successMsg: null };
        });
    }

    handleUnsubscribeOne = async (index) => {
        const lang = this.props.lang || 'en';
        const t = T[lang];
        if (!window.confirm(t.confirmUnsub)) return;

        const { email, originalSubs, verifiedCode, emailToken } = this.state;
        const sub = originalSubs[index];

        this.setState({ loading: true, error: null, successMsg: null });

        const authPayload = emailToken ? { token: emailToken } : { code: verifiedCode };

        try {
            const response = await axios.post('/api/subscriptions/unsubscribe-one', {
                email: email.trim(),
                topic: sub.topic,
                ...authPayload,
            });
            if (response.data.status === 'success') {
                this.setState(prev => {
                    const newOriginal = prev.originalSubs.filter((_, i) => i !== index);
                    const newEdited = prev.editedSubs.filter((_, i) => i !== index);
                    return {
                        originalSubs: newOriginal,
                        editedSubs: newEdited,
                        loading: false,
                    };
                });
            } else {
                this.setState({ error: response.data.error || t.errorFail, loading: false });
            }
        } catch (e) {
            this.setState({ error: t.errorFail, loading: false });
        }
    }

    handleSubmitChanges = async () => {
        const { email, originalSubs, editedSubs, verifiedCode, emailToken } = this.state;
        const lang = this.props.lang || 'en';
        const t = T[lang];

        const changes = [];
        for (let i = 0; i < originalSubs.length; i++) {
            const orig = originalSubs[i];
            const edit = editedSubs[i];
            if (!edit) continue;

            const newUtcTime = localTimeToUtc(edit.localTime);
            if (orig.topic !== edit.topic || orig.deliverTime !== newUtcTime) {
                changes.push({
                    oldTopic: orig.topic,
                    oldDeliverTime: orig.deliverTime,
                    newTopic: edit.topic.trim(),
                    newDeliverTime: newUtcTime,
                });
            }
        }

        if (changes.length === 0) {
            this.setState({ successMsg: t.successTitle, error: null });
            return;
        }

        this.setState({ loading: true, error: null, successMsg: null });

        const authPayload = emailToken ? { token: emailToken } : { code: verifiedCode };

        try {
            const response = await axios.post('/api/subscriptions/update', {
                email: email.trim(),
                ...authPayload,
                changes,
            });
            if (response.data.status === 'success') {
                const queryResp = emailToken
                    ? await axios.get('/api/subscriptions/by-token', { params: { token: emailToken } })
                    : await axios.get('/api/subscriptions', { params: { email: email.trim(), code: verifiedCode } });
                if (queryResp.data.status === 'success') {
                    const subs = (queryResp.data.subscriptions || []).map(s => ({
                        topic: s.topic,
                        deliverTime: s.deliverTime,
                        localTime: utcTimeToLocal(s.deliverTime),
                    }));
                    this.setState({
                        originalSubs: subs.map(s => ({ ...s })),
                        editedSubs: subs.map(s => ({ ...s })),
                        loading: false,
                        successMsg: t.successTitle,
                    });
                }
            } else {
                this.setState({ error: response.data.error || t.errorFail, loading: false });
            }
        } catch (e) {
            this.setState({ error: t.errorFail, loading: false });
        }
    }

    render() {
        const { step, email, code, editedSubs, loading, error, successMsg } = this.state;
        const lang = this.props.lang || 'en';
        const t = T[lang];
        const times = DELIVER_TIMES[lang];

        return (
            <div className="unsub-container">
                <div className="unsub-hero">
                    <h1>DayPop</h1>
                    <p>{t.title}</p>
                </div>

                <div className="unsub-card">
                    {error && <div className="unsub-error">{error}</div>}
                    {successMsg && <div className="unsub-success-msg">{successMsg}</div>}

                    {step === 'email' && (
                        <div className="unsub-step">
                            <div className="unsub-form-group">
                                <label className="unsub-label">{t.emailLabel}</label>
                                <input
                                    type="email"
                                    className="unsub-input"
                                    value={email}
                                    onChange={e => this.setState({ email: e.target.value, error: null })}
                                    placeholder={t.emailPlaceholder}
                                    disabled={loading}
                                    onKeyDown={e => e.key === 'Enter' && this.handleSendCode()}
                                />
                            </div>
                            <button className="unsub-btn-primary" onClick={this.handleSendCode} disabled={loading}>
                                {loading ? t.sendingCode : t.sendCodeBtn}
                            </button>
                            <a href="/" className="unsub-btn-cancel">{t.cancelBtn}</a>
                        </div>
                    )}

                    {step === 'verify' && (
                        <div className="unsub-step unsub-code-step">
                            <h2 className="unsub-code-title">{t.codeTitle}</h2>
                            <p className="unsub-code-desc">{t.codeDesc}</p>
                            <input
                                type="text"
                                className="unsub-code-input"
                                value={code}
                                onChange={e => this.setState({ code: e.target.value.replace(/\D/g, '').slice(0, 4), error: null, successMsg: null })}
                                placeholder={t.codePlaceholder}
                                maxLength={4}
                                disabled={loading}
                                onKeyDown={e => e.key === 'Enter' && this.handleVerifyAndQuery()}
                            />
                            <button
                                className="unsub-btn-primary"
                                onClick={this.handleVerifyAndQuery}
                                disabled={loading || code.trim().length !== 4}
                                style={{ marginTop: '1.5rem', width: '240px' }}
                            >
                                {loading ? t.verifying : t.verifyBtn}
                            </button>
                            <button className="unsub-btn-link" onClick={this.handleResendCode} disabled={loading}>
                                {t.resendCode}
                            </button>
                            <a href="/" className="unsub-btn-cancel">{t.cancelBtn}</a>
                        </div>
                    )}

                    {step === 'list' && (
                        <div className="unsub-step">
                            {editedSubs.length === 0 ? (
                                <div className="unsub-empty">
                                    <p>{t.noSubscriptions}</p>
                                    <a href="/" className="unsub-btn-secondary">{t.backBtn}</a>
                                </div>
                            ) : (
                                <>
                                    <div className="unsub-list">
                                        {editedSubs.map((sub, i) => (
                                            <div key={i} className="unsub-item unsub-item-editable">
                                                <div className="unsub-item-info">
                                                    <input
                                                        type="text"
                                                        className="unsub-edit-topic"
                                                        value={sub.topic}
                                                        onChange={e => this.handleTopicChange(i, e.target.value)}
                                                        disabled={loading}
                                                        maxLength={100}
                                                    />
                                                    <select
                                                        className="unsub-edit-time"
                                                        value={sub.localTime}
                                                        onChange={e => this.handleTimeChange(i, e.target.value)}
                                                        disabled={loading}
                                                    >
                                                        {times.map(t => (
                                                            <option key={t.value} value={t.value}>{t.label}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <button
                                                    className="unsub-btn-remove"
                                                    onClick={() => this.handleUnsubscribeOne(i)}
                                                    disabled={loading}
                                                    title={t.unsubscribeOne}
                                                >
                                                    {t.unsubscribeOne}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <button className="unsub-btn-primary" onClick={this.handleSubmitChanges} disabled={loading} style={{ marginTop: '1rem' }}>
                                        {loading ? t.submitting : t.submitBtn}
                                    </button>
                                    <a href="/" className="unsub-btn-cancel">{t.cancelBtn}</a>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        );
    }
}

export default Unsubscribe;

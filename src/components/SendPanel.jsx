import { useState } from 'react'
import { ethers } from 'ethers'
import { useLang } from '../i18n/LangContext'
import { ARCSCAN_TX_URL } from '../constants/network'

export default function SendPanel({ signer, onRefreshBalance, setStatus, addToHistory }) {
  const { t } = useLang()
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')
  const [isSending, setIsSending] = useState(false)

  const handleSend = async () => {
    if (!signer || !recipient || !amount) return
    setIsSending(true)
    setStatus({ type: 'info', message: t('sendingTokens', { amount }) })

    try {
      const tx = await signer.sendTransaction({
        to: recipient,
        value: ethers.parseEther(amount)
      })
      setStatus({ type: 'info', message: t('txSentWaiting') })
      const receipt = await tx.wait()
      
      setStatus({ type: 'success', message: t('sendSuccess') })
      addToHistory({
        type: 'Send USDC',
        hash: receipt.hash,
        timestamp: new Date().toISOString(),
        arcScanTx: ARCSCAN_TX_URL(receipt.hash)
      })
      onRefreshBalance()
      setRecipient('')
      setAmount('')
    } catch (err) {
      setStatus({ type: 'error', message: t('sendFail', { msg: err.message }) })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <section className="card">
      <h2>{t('appKitSend')}</h2>
      <p className="deploy-desc">{t('sendDesc')}</p>
      
      <div className="deploy-form">
        <div className="form-field">
          <label className="label">{t('recipientAddress')}</label>
          <input 
            className="input" 
            placeholder="0x..." 
            value={recipient} 
            onChange={e => setRecipient(e.target.value)} 
          />
        </div>
        <div className="form-field">
          <label className="label">{t('amount')} (USDC)</label>
          <input 
            className="input" 
            type="number"
            placeholder="1.5" 
            value={amount} 
            onChange={e => setAmount(e.target.value)} 
          />
        </div>
        <button
          className="btn btn-primary"
          disabled={isSending || !recipient || !amount}
          onClick={handleSend}
        >
          {isSending ? <><span className="spinner" /> {t('sendingDots')}</> : t('sendBtn')}
        </button>
      </div>
    </section>
  )
}

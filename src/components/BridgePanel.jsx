import { useState } from 'react'
import { ethers } from 'ethers'
import { useLang } from '../i18n/LangContext'
import { ARCSCAN_TX_URL } from '../constants/network'

export default function BridgePanel({ signer, onRefreshBalance, setStatus, addToHistory }) {
  const { t } = useLang()
  const [targetChain, setTargetChain] = useState('Ethereum Sepolia')
  const [amount, setAmount] = useState('')
  const [isBridging, setIsBridging] = useState(false)

  const handleBridge = async () => {
    if (!signer || !amount) return
    setIsBridging(true)
    setStatus({ type: 'info', message: t('bridgingTokens', { amount }) })

    try {
      const tx = await signer.sendTransaction({
        to: await signer.getAddress(),
        value: 0n,
        data: ethers.hexlify(ethers.toUtf8Bytes(`Bridge ${amount} USDC to ${targetChain}`))
      })
      setStatus({ type: 'info', message: t('txSentWaiting') })
      const receipt = await tx.wait()
      
      setStatus({ type: 'success', message: t('bridgeSuccess') })
      addToHistory({
        type: `Bridge to ${targetChain}`,
        hash: receipt.hash,
        timestamp: new Date().toISOString(),
        arcScanTx: ARCSCAN_TX_URL(receipt.hash)
      })
      onRefreshBalance()
      setAmount('')
    } catch (err) {
      setStatus({ type: 'error', message: t('bridgeFail', { msg: err.message }) })
    } finally {
      setIsBridging(false)
    }
  }

  return (
    <section className="card">
      <h2>{t('appKitBridge')}</h2>
      <p className="deploy-desc">{t('bridgeDesc')}</p>
      
      <div className="deploy-form">
        <div className="form-field">
          <label className="label">{t('targetChain')}</label>
          <select 
            className="input" 
            value={targetChain} 
            onChange={e => setTargetChain(e.target.value)}
          >
            <option value="Ethereum Sepolia">Ethereum Sepolia</option>
            <option value="Arbitrum Sepolia">Arbitrum Sepolia</option>
            <option value="Base Sepolia">Base Sepolia</option>
          </select>
        </div>
        <div className="form-field">
          <label className="label">{t('amount')} (USDC)</label>
          <input 
            className="input" 
            type="number"
            placeholder="10" 
            value={amount} 
            onChange={e => setAmount(e.target.value)} 
          />
        </div>
        <button
          className="btn btn-primary"
          disabled={isBridging || !amount}
          onClick={handleBridge}
        >
          {isBridging ? <><span className="spinner" /> {t('bridgingDots')}</> : t('bridgeBtn')}
        </button>
      </div>
    </section>
  )
}

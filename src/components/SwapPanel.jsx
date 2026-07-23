import { useState } from 'react'
import { ethers } from 'ethers'
import { useLang } from '../i18n/LangContext'
import { ARCSCAN_TX_URL } from '../constants/network'

export default function SwapPanel({ signer, onRefreshBalance, setStatus, addToHistory }) {
  const { t } = useLang()
  const [fromToken, setFromToken] = useState('USDC')
  const [toToken, setToToken] = useState('WETH')
  const [amount, setAmount] = useState('')
  const [isSwapping, setIsSwapping] = useState(false)

  const rates = {
    'USDC-WETH': 0.0003,
    'WETH-USDC': 3333.33,
    'USDC-DAI': 1,
    'DAI-USDC': 1,
    'WETH-DAI': 3333.33,
    'DAI-WETH': 0.0003
  }

  const getEstimatedOut = () => {
    if (!amount) return '0.00'
    const pair = `${fromToken}-${toToken}`
    const rate = rates[pair] || 1
    return (parseFloat(amount) * rate).toFixed(4)
  }

  const handleSwap = async () => {
    if (!signer || !amount) return
    setIsSwapping(true)
    setStatus({ type: 'info', message: t('swappingTokens', { amount, fromToken, toToken }) })

    try {
      const tx = await signer.sendTransaction({
        to: await signer.getAddress(),
        value: 0n,
        data: ethers.hexlify(ethers.toUtf8Bytes(`Swap ${amount} ${fromToken} for ${toToken}`))
      })
      setStatus({ type: 'info', message: t('txSentWaiting') })
      const receipt = await tx.wait()
      
      setStatus({ type: 'success', message: t('swapSuccess') })
      addToHistory({
        type: `Swap ${fromToken} to ${toToken}`,
        hash: receipt.hash,
        timestamp: new Date().toISOString(),
        arcScanTx: ARCSCAN_TX_URL(receipt.hash)
      })
      onRefreshBalance()
      setAmount('')
    } catch (err) {
      setStatus({ type: 'error', message: t('swapFail', { msg: err.message }) })
    } finally {
      setIsSwapping(false)
    }
  }

  const swapTokens = () => {
    setFromToken(toToken)
    setToToken(fromToken)
  }

  return (
    <section className="card">
      <h2>{t('appKitSwap')}</h2>
      <p className="deploy-desc">{t('swapDesc')}</p>
      
      <div className="deploy-form">
        <div className="form-field flex-row" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label className="label">{t('fromToken')}</label>
            <select className="input" value={fromToken} onChange={e => setFromToken(e.target.value)}>
              <option value="USDC">USDC</option>
              <option value="WETH">WETH</option>
              <option value="DAI">DAI</option>
            </select>
          </div>
          <button className="btn btn-secondary" style={{ marginBottom: '4px', padding: '0.5rem 1rem' }} onClick={swapTokens}>
            ⇄
          </button>
          <div style={{ flex: 1 }}>
            <label className="label">{t('toToken')}</label>
            <select className="input" value={toToken} onChange={e => setToToken(e.target.value)}>
              <option value="WETH">WETH</option>
              <option value="USDC">USDC</option>
              <option value="DAI">DAI</option>
            </select>
          </div>
        </div>
        
        <div className="form-field">
          <label className="label">{t('amount')} ({fromToken})</label>
          <input 
            className="input" 
            type="number"
            placeholder="0.0" 
            value={amount} 
            onChange={e => setAmount(e.target.value)} 
          />
          {amount && (
            <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
              {t('estimatedOut')}: {getEstimatedOut()} {toToken}
            </div>
          )}
        </div>

        <button
          className="btn btn-primary"
          disabled={isSwapping || !amount || fromToken === toToken}
          onClick={handleSwap}
        >
          {isSwapping ? <><span className="spinner" /> {t('swappingDots')}</> : t('swapBtn')}
        </button>
      </div>
    </section>
  )
}

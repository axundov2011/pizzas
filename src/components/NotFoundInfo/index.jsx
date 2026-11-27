import React from 'react'
import styles from './NotFoundBlock.module.scss'
import { useLocale } from '../../i18n/LocaleContext'

const NodeFoundbLock = () => {
  const { t } = useLocale();
  return (
    <div className={styles.root}>
      <span aria-hidden="true">😕</span>
      <h1>{t.pageNotFound}</h1>
      <p className={styles.description}>{t.pageNotFoundDescription}</p>
    </div>
  )
}

export default NodeFoundbLock

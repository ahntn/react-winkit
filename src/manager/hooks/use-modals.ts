import { useContext } from 'react'

import { ModalsContext } from '../modals-context'

export const useModals = () => {
  const modals = useContext(ModalsContext)
  if (!modals) {
    throw new Error('useModals must be used inside <ModalProvider>')
  }
  return modals
}

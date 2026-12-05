import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { ApiError } from '@/api/request'
import { t } from '@/i18n'

/** Same upload flow for local photos and WeChat's native avatar picker. */
export function useAvatar() {
  const auth = useAuthStore()
  const uploading = ref(false)
  let openType: 'chooseAvatar' | undefined
  // #ifdef MP-WEIXIN
  openType = 'chooseAvatar'
  // #endif
  async function upload(path?: string) {
    if (!path || uploading.value) return
    uploading.value = true
    uni.showLoading({ title: t('上传头像中…'), mask: true })
    try {
      await auth.updateAvatarAction(path)
      uni.showToast({ title: t('头像已更新'), icon: 'success' })
    } catch (error) {
      uni.showToast({ title: error instanceof ApiError ? t(error.message) : t('头像上传失败'), icon: 'none' })
    } finally {
      uploading.value = false
      uni.hideLoading()
    }
  }
  function choose() {
    // #ifndef MP-WEIXIN
    if (uploading.value) return
    uni.chooseImage({
      count: 1, sizeType: ['compressed'], sourceType: ['album', 'camera'],
      success: result => { void upload(result.tempFilePaths[0]) },
      fail: error => {
        if (!/cancel/i.test(error.errMsg || '')) uni.showToast({ title: t('无法选择图片，请重试'), icon: 'none' })
      },
    })
    // #endif
  }
  return { uploading, openType, choose, onChoose: (event: { detail?: { avatarUrl?: string } }) => upload(event.detail?.avatarUrl) }
}

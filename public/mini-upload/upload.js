(() => {
  const match = /^#([a-f0-9]{32})\.([A-Za-z0-9_-]{43})$/.exec(location.hash)
  const input = document.getElementById('files')
  const pick = document.getElementById('pick')
  const finish = document.getElementById('finish')
  const message = document.getElementById('message')
  const error = document.getElementById('error')
  const list = document.getElementById('list')
  if (!match) {
    message.textContent = '请从小程序的原图上传入口打开此页。'
    return
  }
  history.replaceState(null, '', location.pathname + location.search)
  const [, id, ticket] = match
  const base = location.origin + '/api/upload-handoff/' + id
  const uploadBase = location.hostname === 'hxiazi.com' ? 'https://upload.hxiazi.com/api/upload-video/handoff/' + id : base
  const auth = { Authorization: 'Upload ' + ticket }
  const stateText = { uploading: '上传中', processing: '视频处理中', ready: '已就绪', failed: '处理失败' }
  const localFailures = []
  let state
  let busy = false
  let finished = false

  function sayError(text) { error.textContent = text; error.hidden = !text }

  async function request(path, method = 'GET') {
    const res = await fetch(base + path, { method, headers: auth, cache: 'no-store' })
    const result = await res.json()
    if (!res.ok || result.status !== 'success') throw new Error(result.message || '暂时无法继续上传')
    return result.data
  }

  function render(progress = '') {
    const rows = state?.items || []
    list.replaceChildren()
    for (const row of rows) {
      const li = document.createElement('li')
      li.textContent = row.name + ' · ' + stateText[row.state]
      list.append(li)
    }
    for (const row of localFailures) {
      const li = document.createElement('li')
      li.textContent = row
      list.append(li)
    }
    const ready = rows.filter(row => row.state === 'ready').length
    pick.disabled = busy || finished || !state
    finish.hidden = busy || !ready || finished
    message.textContent = progress || (ready ? `已就绪 ${ready} 项` : '照片最多 20 MB，单段视频最多 500 MB。')
  }

  function send(file, kind, itemId) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', `${uploadBase}/items/${kind}/${itemId}`)
      xhr.setRequestHeader('Authorization', auth.Authorization)
      xhr.responseType = 'json'
      xhr.timeout = 600000
      xhr.upload.onprogress = event => {
        if (event.lengthComputable) render(`${file.name} · ${Math.round(event.loaded * 100 / event.total)}%`)
      }
      xhr.onload = () => {
        if (xhr.status < 300 && xhr.response?.status === 'success') resolve(xhr.response.data)
        else reject(new Error(xhr.response?.message || '上传失败，请重试'))
      }
      xhr.onerror = xhr.ontimeout = () => reject(new Error('网络连接中断，请重试'))
      const data = new FormData()
      data.append(kind, file, file.name)
      xhr.send(data)
    })
  }

  function back() {
    const bridge = window.wx?.miniProgram
    if (bridge?.navigateBack) bridge.navigateBack({ delta: 1, fail: () => render('请点击左上角返回小程序。') })
    else render('请点击左上角返回小程序。')
  }

  async function complete() {
    await request('/finish', 'POST')
    finished = true
    render('上传完成，正在返回小程序…')
    back()
  }

  async function refresh() {
    state = await request('/web')
    finished = state.finished
  }

  function makeItemId() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('')
  }

  async function waitForProcessing() {
    const deadline = Date.now() + 300000
    while (state.items.some(row => row.state === 'processing' || row.state === 'uploading') && Date.now() < deadline) {
      render('正在等待服务器处理媒体…')
      await new Promise(resolve => setTimeout(resolve, 2500))
      await refresh()
    }
  }

  async function sendFiles(files) {
    busy = true
    localFailures.length = 0
    sayError('')
    render('正在准备文件…')
    try {
      await refresh()
      for (const file of files) {
        const kind = file.type.startsWith('video/') || /\.(mp4|mov|webm|avi|mkv|3gp|m4v|wmv)$/i.test(file.name) ? 'video' : 'image'
        const rowCount = state.items.filter(row => row.kind === kind).length
        if (rowCount >= state.limits[kind]) {
          localFailures.push(`${file.name} · 已达到此批次的数量上限`)
          continue
        }
        const itemId = makeItemId()
        try {
          state.items.push(await send(file, kind, itemId))
        } catch (failure) {
          try { await refresh() } catch { /* Keep the last visible state while offline. */ }
          if (!state.items.some(row => row.id === itemId)) localFailures.push(`${file.name} · ${failure.message}`)
        }
        render()
      }
      await waitForProcessing()
      if (!localFailures.length && state.items.length && state.items.every(row => row.state === 'ready')) await complete()
      else sayError('部分文件还没就绪。可重试，或带回已上传的内容。')
    } catch (failure) { sayError(failure.message) }
    finally { busy = false; if (!finished) render() }
  }

  pick.onclick = () => input.click()
  input.onchange = () => {
    const files = Array.from(input.files)
    input.value = ''
    if (files.length && !busy) void sendFiles(files)
  }
  finish.onclick = async () => {
    if (busy) return
    busy = true
    sayError('')
    render()
    try { await complete() }
    catch (failure) { sayError(failure.message) }
    finally { busy = false; if (!finished) render() }
  }
  refresh().then(() => {
    render()
    if (finished) back()
  }).catch(failure => { message.textContent = ''; sayError(failure.message) })
})()

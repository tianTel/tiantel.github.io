const covers = [
  ['noon','教学楼 · 晴午'], ['sunset','篮球场 · 暮色'],
  ['night-rain','前院 · 雨中灯火'], ['dawn','综合楼 · 晨光']
]
const photos = [
  ['slope','树荫坡 · 林下微雨'], ['indoor','教室 · 晚自习'], ['sunset','篮球场 · 暮色'],
  ['dawn','综合楼 · 晨光'], ['night-rain','前院 · 雨中灯火'], ['gate-rain','校门 · 雨夜']
]
const $ = selector => document.querySelector(selector)
const viewer = $('dialog')
const setImage = (image,[name,title]) => {
  image.alt = title
  image.src = 'images/' + name + '.jpg'
}
let coverIndex = 0
let photoIndex = 0
function change(step) {
  if (viewer.open) {
    photoIndex = (photoIndex + step + photos.length) % photos.length
    setImage($('.large'), photos[photoIndex])
    $('#caption').textContent = photos[photoIndex][1]
  } else {
    coverIndex = (coverIndex + step + covers.length) % covers.length
    setImage($('.scenery'), covers[coverIndex])
    $('#counter').textContent = '0' + (coverIndex + 1) + ' / 04'
  }
}
for (const button of document.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => change(Number(button.dataset.step)))
}
photos.forEach((photo, i) => {
  const button = document.createElement('button')
  const image = new Image()
  image.loading = 'lazy'
  setImage(image,photo)
  image.alt = ''
  button.append(image,photo[1])
  button.addEventListener('click', () => {
    photoIndex = i
    viewer.showModal()
    change(0)
  })
  $('.gallery').append(button)
})
viewer.addEventListener('keydown',event => {
  if (event.key === 'ArrowRight') change(1)
  if (event.key === 'ArrowLeft') change(-1)
})
viewer.addEventListener('click',event => {
  if (event.target === viewer) viewer.close()
})
$('#play').href = location.protocol.startsWith('http') ? 'campus/' : 'campus/offline.html'

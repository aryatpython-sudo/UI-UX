import { createMusic } from './music.js'

const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const flatLayout = matchMedia('(prefers-reduced-motion: reduce), (max-height: 610px)')
const header = $('.header')
const navToggle = $('.nav-toggle')
const navLinks = all('.header nav a')
const sound = $('.sound')

function navigation(open) {
  header.classList.toggle('expanded', open)
  navToggle.setAttribute('aria-expanded', String(open))
  navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
  if (open) requestAnimationFrame(() => navLinks[0].focus({ preventScroll: true }))
}
navToggle.addEventListener('click', () => navigation(!header.classList.contains('expanded')))
document.addEventListener('click', event => {
  if (header.classList.contains('expanded') && !event.target.closest('.nav-toggle')) navigation(false)
})
document.addEventListener('focusin', event => {
  if (header.classList.contains('expanded') && !header.contains(event.target)) navigation(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    navigation(false)
    navToggle.focus()
  }
})

const music = createMusic()
async function setSound(on) {
  sound.setAttribute('aria-pressed', String(on))
  sound.setAttribute('aria-label', on ? 'Stop café music' : 'Play café music')
  $('.sound-label').textContent = on ? 'Sound on' : 'Sound off'
  if (!on) return music.stop()
  try {
    await music.play()
  } catch {
    setSound(false)
    $('.sound-label').textContent = 'Retry audio'
  }
}
sound.addEventListener('click', () => setSound(sound.getAttribute('aria-pressed') !== 'true'))
window.addEventListener('pagehide', () => setSound(false))

const localClock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true
})
function showHours() {
  const now = new Date()
  const hour = (now.getUTCHours() + 5 + (now.getUTCMinutes() >= 30 ? 1 : 0)) % 24
  const open = hour >= 8 && hour < 21
  document.body.classList.toggle('is-open', open)
  for (const label of all('[data-status]')) {
    label.textContent = (open ? 'Open now' : 'Closed') + ' · ' + localClock.format(now)
  }
}
showHours()
setInterval(showHours, 15000)

// Menu buttons provide a pointer preview and the same full details by touch or keyboard.
const categories = all('.filters button')
const dishes = all('.dish')
const stack = all('.stack img')
const dialog = $('.detail')
let currentGroup = 0
let previewIndex = 0
function preview(index) {
  if (previewIndex === index) return
  previewIndex = index
  const start = currentGroup * 3
  stack.forEach((photo, layer) => {
    const dish = dishes[start + (index + 2 - layer) % 3]
    photo.src = 'assets/' + dish.dataset.photo + '.webp'
    if (reduce.matches) return
    photo.getAnimations().forEach(animation => animation.cancel())
    photo.animate([
      { translate: '9% 5%', rotate: '8deg', opacity: .45 },
      { translate: '0 0', rotate: '0deg', opacity: 1 }
    ], { duration: 360, delay: layer * 28, fill: 'backwards', easing: 'cubic-bezier(.16,.7,.25,1)' })
  })
}
function setActive(group, index) {
  group.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
}
categories.forEach((button, group) => button.addEventListener('click', () => {
  if (group === currentGroup) return
  currentGroup = group
  setActive(categories, group)
  dishes.forEach((dish, index) => {
    dish.hidden = Math.floor(index / 3) !== group
    if (!dish.hidden && !reduce.matches) {
      dish.animate([{ opacity: .25, translate: '0 10px' }, { opacity: 1, translate: '0 0' }],
        { duration: 280, delay: index % 3 * 35, fill: 'backwards', easing: 'ease-out' })
    }
  })
  preview(group * 3)
}))
dishes.forEach((dish, i) => {
  dish.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') preview(i)
  })
  dish.addEventListener('focus', () => preview(i))
  dish.addEventListener('click', () => {
    preview(i)
    const title = dish.querySelector('.dish-name').firstChild.textContent
    $('#item-title').textContent = title
    $('.detail img').src = 'assets/' + dish.dataset.photo + '.webp'
    $('.detail img').alt = title
    $('.detail .eyebrow').textContent = categories[currentGroup].textContent + ' · ' + dish.querySelector('.price').textContent
    $('.description').textContent = dish.dataset.details
    $('.info').textContent = dish.dataset.info === 'Dairy-free' ? 'Dairy-free' : 'Contains ' + dish.dataset.info.toLowerCase() + '.'
    dialog.showModal()
  })
})
$('.close').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
})

// Reveal each spread once, without hiding content before JavaScript loads.
if ('IntersectionObserver' in window && !reduce.matches) {
  const enter = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      enter.unobserve(target)
      if (reduce.matches) continue
      const stack = target.matches('.stack')
      const elements = stack ? [...target.children] : [target]
      elements.forEach((el, index) => {
        el.animate([
          { opacity: .1, translate: stack ? '0 18%' : '0 34px', rotate: stack ? '10deg' : '0deg' },
          { opacity: 1, translate: '0 0', rotate: '0deg' }
        ], { duration: stack ? 740 : 560, delay: index * 90, fill: 'backwards', easing: 'cubic-bezier(.2,.75,.2,1)' })
      })
    }
  }, { threshold: .12 })
  all('.story-copy, .menu-main, .stack, .gallery-head, .visit-info, .signoff').forEach(el => enter.observe(el))
}

// Derive every scene from native scroll position, including reverse scrolling, anchor jumps and resizes.
const hero = $('.hero')
const photo = $('.hero-photo')
const brand = $('.brand')
const story = $('.story')
const prints = all('.story-images img')
const gallery = $('.gallery')
const film = $('.film')
const progress = $('.progress div')
const moments = all('.gallery-controls button')
const sections = navLinks.map(link => $(link.hash))
const clamp = x => Math.max(0, Math.min(1, x))
let positions
let activeSection
let activeMoment
let queued = false
function measure() {
  positions = {
    heroHeight: hero.offsetHeight,
    storyTop: story.offsetTop,
    storyLength: story.offsetHeight - $('.story-scene').offsetHeight,
    galleryTop: gallery.offsetTop,
    galleryLength: gallery.offsetHeight - $('.gallery-window').offsetHeight,
    travel: film.scrollWidth - document.documentElement.clientWidth * .86,
    offsets: sections.map(section => section.offsetTop)
  }
  render()
}
function render() {
  queued = false
  const y = window.scrollY
  const { heroHeight, storyTop, storyLength, galleryTop, galleryLength, travel, offsets } = positions
  const cut = y > heroHeight * .80
  header.classList.toggle('compact', cut)
  sound.classList.toggle('floating', y > 38)
  const selected = offsets.findLastIndex(top => top <= y + innerHeight * .43)
  if (selected !== activeSection) {
    activeSection = selected
    navLinks.forEach((link, i) => {
      if (i === selected) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  if (flatLayout.matches) {
    for (const element of [photo, brand, film, ...prints]) element.style.removeProperty('transform')
    brand.style.removeProperty('opacity')
    return
  }
  if (y <= heroHeight * 1.1) {
    photo.style.transform = 'translateY(' + y * .23 + 'px)'
    brand.style.transform = 'translateY(' + y * .11 + 'px)'
    brand.style.opacity = 1 - clamp(y / heroHeight * 2.3)
  }
  if (y > storyTop - innerHeight * 1.1 && y < storyTop + storyLength + innerHeight * 1.1) {
    const t = (y - storyTop - storyLength / 2) / innerHeight
    const travelY = [61, 105, 90, 68]
    prints.forEach((image, i) => {
      const x = (i % 2 ? 1 : -1) * Math.abs(t) * 14
      image.style.transform = 'translate3d(' + x + '%, ' + (-travelY[i] * t) + '%, 0)'
    })
  }
  const t = clamp((y - galleryTop) / galleryLength)
  film.style.transform = 'translate3d(' + (-travel * t) + 'px,0,0)'
  progress.style.transform = 'translateX(' + t * 200 + '%)'
  const moment = Math.round(t * 2)
  if (moment !== activeMoment) {
    activeMoment = moment
    setActive(moments, moment)
  }
}
moments.forEach((button, index) => button.addEventListener('click', () => {
  window.scrollTo({ top: positions.galleryTop + positions.galleryLength * index / 2, behavior: 'smooth' })
}))
window.addEventListener('scroll', () => {
  if (!queued) requestAnimationFrame(render)
  queued = true
}, { passive: true })
window.addEventListener('resize', measure)
flatLayout.addEventListener('change', measure)
document.fonts.ready.then(measure)
measure()

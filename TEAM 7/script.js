
    (function(){
      const appliedSet = new Set()
      const jobsGrid = document.getElementById('jobsGrid')
      const totalJobsEl = document.getElementById('totalJobs')
      const appliedJobsEl = document.getElementById('appliedJobs')
      const remainingJobsEl = document.getElementById('remainingJobs')
      const searchEl = document.getElementById('search')
      const locationFilterEl = document.getElementById('locationFilter')
      const toast = document.getElementById('toast')

      const modeButtons = document.querySelectorAll('.mode-button')
      let selectedMode = 'all'

      const loginBtn = document.getElementById('loginBtn')
      const loginModal = document.getElementById('loginModal')
      const loginForm = document.getElementById('loginForm')
      const cancelLogin = document.getElementById('cancelLogin')

      function init(){
        populateLocations()
        attachApplyHandlers()
        setupModeButtons()
        setupLogin()
        updateStats()
        searchEl.addEventListener('input', applyFilters)
        locationFilterEl.addEventListener('change', applyFilters)
      }

      function populateLocations(){
        const locations = Array.from(document.querySelectorAll('.job-card'))
          .map(c=>c.dataset.location)
          .filter((v,i,a)=>a && a.indexOf(v)===i)
        locations.forEach(loc=>{
          if(!Array.from(locationFilterEl.options).some(o=>o.value===loc)){
            const opt = document.createElement('option')
            opt.value = loc
            opt.textContent = loc
            locationFilterEl.appendChild(opt)
          }
        })
      }

      function attachApplyHandlers(){
        document.querySelectorAll('.apply').forEach(btn=>{
          if(!btn.dataset._appliedHandler){
            btn.addEventListener('click', onApply)
            btn.dataset._appliedHandler = '1'
          }
        })
      }

      function onApply(e){
        const btn = e.currentTarget
        const id = btn.dataset.jobid
        if(!id) return
        if(appliedSet.has(id)) return
        appliedSet.add(id)
        btn.textContent = 'Applied'
        btn.disabled = true
        btn.classList.add('applied')
        showToast('Application sent')
        updateStats()
      }

      function setupModeButtons(){
        if(!modeButtons || !modeButtons.length) return
        modeButtons.forEach(b=>{
          b.addEventListener('click', ()=>{
            selectedMode = b.dataset.mode || 'all'
            modeButtons.forEach(x=>x.classList.toggle('active', x===b))
            applyFilters()
          })
        })
        const first = document.querySelector('.mode-button[data-mode="all"]')
        if(first) first.classList.add('active')
      }

      function modeMatches(card){
        if(!selectedMode || selectedMode==='all') return true
        const loc = (card.dataset.location||'').toLowerCase()
        if(selectedMode==='remote' || selectedMode==='online') return loc==='remote'
        if(selectedMode==='hybrid') return loc==='hybrid'
        if(selectedMode==='offline') return (loc !== 'remote' && loc !== 'hybrid')
        return true
      }

      function applyFilters(){
        const q = (searchEl.value || '').trim().toLowerCase()
        const loc = locationFilterEl.value
        document.querySelectorAll('.job-card').forEach(card=>{
          const company = (card.dataset.company||'').toLowerCase()
          const location = card.dataset.location || ''
          const matchesQuery = !q || company.indexOf(q)!==-1
          const matchesLoc = !loc || location===loc
          const matchesMode = modeMatches(card)
          card.style.display = (matchesQuery && matchesLoc && matchesMode) ? '' : 'none'
        })
      }

      function updateStats(){
        const total = document.querySelectorAll('.job-card').length
        const applied = appliedSet.size
        totalJobsEl.textContent = total
        appliedJobsEl.textContent = applied
        remainingJobsEl.textContent = Math.max(0, total - applied)
      }

      let toastTimer = null
      function showToast(msg){
        toast.textContent = msg
        toast.classList.add('show')
        clearTimeout(toastTimer)
        toastTimer = setTimeout(()=>toast.classList.remove('show'),2000)
      }

      function setupLogin(){
        if(!loginBtn || !loginModal) return
        const saved = localStorage.getItem('sjpUser')
        if(saved) showUser(saved)

        loginBtn.addEventListener('click', ()=>{
          openLogin()
        })
        if(cancelLogin) cancelLogin.addEventListener('click', closeLogin)
        if(loginForm){
          loginForm.addEventListener('submit', e=>{
            e.preventDefault()
            const name = (document.getElementById('username').value||'').trim()
            if(!name) return
            localStorage.setItem('sjpUser', name)
            closeLogin()
            showToast('Signed in as ' + name)
            showUser(name)
          })
        }
      }

      function openLogin(){
        loginModal.setAttribute('aria-hidden','false')
        setTimeout(()=>document.getElementById('username').focus(),50)
      }
      function closeLogin(){
        loginModal.setAttribute('aria-hidden','true')
      }

      function showUser(name){
        if(!loginBtn) return
        const parent = loginBtn.parentElement
        const wrapper = document.createElement('div')
        wrapper.className = 'user-greeting'
        const span = document.createElement('span')
        span.textContent = 'Hello, ' + name
        span.style.marginRight = '8px'
        const out = document.createElement('button')
        out.textContent = 'Logout'
        out.className = 'login-btn'
        out.addEventListener('click', ()=>{
          localStorage.removeItem('sjpUser')
          wrapper.remove()
          parent.appendChild(loginBtn)
          showToast('Signed out')
        })
        wrapper.appendChild(span)
        wrapper.appendChild(out)
        if(loginBtn.parentElement) loginBtn.remove()
        parent.appendChild(wrapper)
      }

      document.addEventListener('click', e=>{
        const btn = e.target.closest('button.apply')
        if(!btn) return
        const id = btn.dataset.jobid
        if(appliedSet.has(id)){
          btn.disabled = true
          btn.textContent = 'Applied'
        }
      })

      init()
    })()
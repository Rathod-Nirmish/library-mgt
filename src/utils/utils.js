// Generate Number
const generateNumber = length => {
  let result = ''
  const characters = '0123456789'
  const charactersLength = characters.length
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength))
  }

  return result
}

// Generate Uid
const generateUID = async (lastRecord, prefix) => {
  let uId = ''
  if (!lastRecord) {
    uId = `${prefix}1000000001`
  } else {
    const lastDataUid = lastRecord.u_id ? lastRecord.u_id : null
    uId = prefix + (Number(lastDataUid.slice(3)) + 1)
  }

  return uId
}

// Pagination
const pagination = async (totalRecords, itemsPerPage, page) => {
  const totalPage = Math.ceil(totalRecords / itemsPerPage)
  const startIndex = (page - 1) * itemsPerPage + 1
  const endIndex = page * itemsPerPage
  const firstPageUrl = `/?page=${page}`

  let prevPageUrl
  if (page === 1) {
    prevPageUrl = null
  } else {
    prevPageUrl = `/?page=${page - 1}`
  }

  const lastPage = totalPage
  //   const page = Number(page)
  let nextPageUrl
  if (lastPage === page) {
    nextPageUrl = null
  } else {
    nextPageUrl = `/?page=${page + 1}`
  }
  const links = []
  for (let i = 1; i <= totalPage; i++) {
    // ------ previous page
    if (i === 1) {
      const obj = {
        url: page !== 1 ? `/?page=${page - 1}` : `/?page=${1}`,
        label: '&laquo; Previous'
      }
      links.push(obj)
    }
    // ------ page
    const obj = {
      url: `/?page=${i}`,
      label: i,
      active: page === i,
      page: i
    }
    links.push(obj)
    // --------- next page
    if (i === totalPage) {
      const obj = {
        url: page !== totalPage ? `/?page=${page + 1}` : `/?page=${totalPage}`,
        label: 'Next &raquo;',
        active: page === totalPage,
        page: page !== totalPage ? page + 1 : totalPage
      }
      links.push(obj)
    }
  }
  const payload = {
    pagination: {
      first_page_url: firstPageUrl,
      from: startIndex,
      items_per_page: Number(itemsPerPage),
      last_page: lastPage,
      links,
      next_page_url: nextPageUrl,
      page: Number(page),
      prev_page_url: prevPageUrl,
      to: endIndex,
      total: Number(totalRecords)
    }
  }

  return payload
}

function shuffle(array) {
  let currentIndex = array.length
  let randomIndex

  // While there remain elements to shuffle.
  while (currentIndex > 0) {
    // Pick a remaining element.
    randomIndex = Math.floor(Math.random() * currentIndex)
    currentIndex--

    // And swap it with the current element.
    ;[array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]]
  }

  return array
}

const generateUserName = async (lastRecord, firstName) => {
  let userName, empId
  if (!lastRecord) {
    empId = '0001'
    userName = firstName + empId
  } else {
    empId = String(Number(lastRecord.emp_id) + 1).padStart(4, '0')
    userName = firstName + empId
  }

  return { empId, userName }
}

module.exports = {
  generateNumber,
  generateUID,
  pagination,
  shuffle,
  generateUserName
}

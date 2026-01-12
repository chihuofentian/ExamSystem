import request from '@/utils/request'

export function Registration(userForm) {
  return new Promise((resolve) => {
    console.log('注册参数：', userForm)
    resolve({ code: 200, message: 'Registration Successful!' })
  })
}

export function login(loginForm) {
  return new Promise((resolve) => {
    resolve({ code: 200, token: 'mock-token' })
  })
}

// export function getInfoInstructor(token) {
//   return request({
//     url: '/user/instructor/info',
//     method: 'get',
//     params: { token }
//   })
// }

// export function getInfoStudent(token) {
//   return request({
//     url: '/user/student/info',
//     method: 'get',
//     params: { token }
//   })
// }

// export function logout() {
//   return request({
//     url: '/user/logout',
//     method: 'post'
//   })
// }

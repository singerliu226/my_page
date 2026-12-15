/**
 * @fileoverview 设置弹窗组件
 * 提供浏览器登录、状态检查等功能。
 * algovate/xhs-mcp 使用 Puppeteer 真实浏览器，需通过浏览器窗口登录。
 */

import React, { useState, useEffect } from 'react';
import { Modal, Button, Space, Alert, Typography, Divider, message, Spin, Steps } from 'antd';
import {
  CheckCircleOutlined,
  WarningOutlined,
  ChromeOutlined,
  LoginOutlined,
  SyncOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import api from '../hooks/useApi';

const { Text, Paragraph } = Typography;

/**
 * 设置弹窗
 * 
 * @param {Object} props
 * @param {boolean} props.open - 是否显示
 * @param {Function} props.onClose - 关闭回调
 */
function SettingsModal({ open, onClose }) {
  const [loginLoading, setLoginLoading] = useState(false);
  const [checkLoading, setCheckLoading] = useState(false);
  const [configInfo, setConfigInfo] = useState(null);
  const [configLoading, setConfigLoading] = useState(false);

  /** 打开时加载当前配置和登录状态 */
  useEffect(() => {
    if (open) {
      loadConfig();
    }
  }, [open]);

  /**
   * 加载配置（带超时保护）
   * 后端 checkStatus 可能需要较长时间（启动 Puppeteer），设置 15 秒超时
   */
  const loadConfig = async () => {
    setConfigLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const res = await fetch('/api/config', {
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setConfigInfo(json.data);
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        message.warning('读取设置超时，请点“检查状态”重试');
      }
      /* 其他错误静默处理 */
    } finally {
      setConfigLoading(false);
    }
  };

  /** 启动浏览器登录 */
  const handleLogin = async () => {
    setLoginLoading(true);
    message.info('请在新打开的 Chrome 窗口登录小红书');
    try {
      await api.login();
      message.success('已登录小红书');
      await loadConfig();
    } catch (err) {
      message.error('登录失败，' + (err.message || '请重试'));
    } finally {
      setLoginLoading(false);
    }
  };

  /** 检测登录状态 */
  const handleCheck = async () => {
    setCheckLoading(true);
    try {
      const result = await api.checkStatus();
      if (result && (result.logged_in || result.loggedIn)) {
        message.success('已登录小红书');
      } else {
        message.warning('未登录或登录已过期，请重新登录');
      }
      await loadConfig();
    } catch (err) {
      message.error('无法检查登录状态，' + (err.message || '请检查服务'));
    } finally {
      setCheckLoading(false);
    }
  };

  const isLoggedIn = configInfo?.loggedIn;

  return (
    <Modal
      title="设置"
      open={open}
      onCancel={onClose}
      footer={null}
      width={560}
    >
      {configLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="正在读取设置…" />
        </div>
      ) : (
        <>
          <Divider orientation="left">登录状态</Divider>

          {isLoggedIn ? (
            <Alert
              message="已登录小红书"
              description="现在可以搜索和采集笔记了。"
              type="success"
              icon={<CheckCircleOutlined />}
              showIcon
              style={{ marginBottom: 16 }}
            />
          ) : (
            <Alert
              message="未确认登录状态"
              description="已登录的话，点“检查状态”刷新。还没登录的话，按下面的步骤操作。"
              type="warning"
              icon={<WarningOutlined />}
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Divider orientation="left">如何登录</Divider>

          <Steps
            direction="vertical"
            size="small"
            current={isLoggedIn ? 2 : 0}
            items={[
              {
                title: '点“打开浏览器登录”',
                description: '连接采集服务后会打开 Chrome 窗口',
              },
              {
                title: '在 Chrome 中完成登录',
                description: '用手机扫码或输入验证码登录小红书',
              },
              {
                title: '登录完成',
                description: 'Chrome 窗口关闭后，回到这里搜索笔记',
              },
            ]}
            style={{ marginBottom: 20 }}
          />

          <Space>
            <Button
              type="primary"
              size="large"
              icon={loginLoading ? <LoadingOutlined /> : <LoginOutlined />}
              loading={loginLoading}
              onClick={handleLogin}
            >
              {loginLoading ? '等待 Chrome 登录…' : '打开浏览器登录'}
            </Button>
            <Button
              icon={<SyncOutlined />}
              loading={checkLoading}
              onClick={handleCheck}
            >
              检查状态
            </Button>
          </Space>

          {isLoggedIn && (
            <Alert
              message="提示"
              description="如果搜不到笔记，可以先检查登录状态。登录过期后需要重新登录。"
              type="info"
              showIcon
              style={{ marginTop: 16, marginBottom: 16 }}
            />
          )}

          <Divider orientation="left" style={{ marginTop: 24 }}>关于</Divider>
          <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 0 }}>
            RedNote Collector v1.0.0 — 小红书内容采集与整理工具
            <br />
            采集服务通过 Puppeteer 操作 Chrome。登录和搜索需要连接该服务。
          </Paragraph>
        </>
      )}
    </Modal>
  );
}

export default SettingsModal;
